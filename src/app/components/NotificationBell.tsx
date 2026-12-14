import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { createRealtimeClient, type RealtimeClient, type SealedLiveQuery } from "@neon/realtime/client";
import { RealtimeProvider, useLiveQuery } from "@neon/realtime-react";
import { buttonVariants } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { api } from "../../lib/apiClient";

type Notification = { id: string; title: string; body: string; read: boolean; time: string };
type LiveRow = { id: string; title: string; body: string; readAt: Date | string | null; createdAt: Date | string };
type Sealed = { url: string; sealed: SealedLiveQuery<LiveRow> };

const sealNotifications = () => api.post<Sealed>("/users/me/notifications/live");
const markAllRead = () => api.post("/users/me/notifications/read").catch(() => {});

/**
 * In-app notifications (admin messages, bookings, payouts, verification results).
 * Live through Neon Realtime: the API seals a query over the user's own notifications and the bell subscribes to it, so new
 * ones appear as soon as they are written. If live updates are unavailable, it falls back to polling every minute.
 */
export default function NotificationBell() {
  const [live, setLive] = useState<Sealed | null>(null);
  const [mode, setMode] = useState<"connecting" | "live" | "poll">("connecting");

  useEffect(() => {
    sealNotifications().then(s => { setLive(s); setMode("live"); }).catch(() => setMode("poll"));
  }, []);

  if (mode === "live" && live) {
    return (
      <RealtimeProvider client={realtimeClient(live.url)}>
        <LiveBell sealed={live.sealed} onFail={() => setMode("poll")} />
      </RealtimeProvider>
    );
  }
  if (mode === "poll") return <PollingBell />;
  return <BellView items={[]} unread={0} onOpenChange={() => {}} />;
}

/** One client (and WebSocket) for the page, shared by every subscription */
let client: RealtimeClient | undefined;
function realtimeClient(url: string) {
  return (client ??= createRealtimeClient({ url }));
}

function LiveBell({ sealed, onFail }: { sealed: SealedLiveQuery<LiveRow>; onFail: () => void }) {
  // Sealed queries expire after about a minute; refreshQuery renews the same query
  const { data, status } = useLiveQuery(sealed, { refreshQuery: () => sealNotifications().then(s => s.sealed) });

  useEffect(() => { if (status === "error") onFail(); }, [status]);

  const items: Notification[] = (data ?? []).map(n => ({ id: n.id, title: n.title, body: n.body, read: !!n.readAt, time: timeAgo(n.createdAt) }));
  const unread = items.filter(n => !n.read).length;
  // Marking read updates the rows in the database, and the subscription brings the change back
  return <BellView items={items} unread={unread} onOpenChange={open => { if (open && unread > 0) markAllRead(); }} />;
}

function PollingBell() {
  const [items, setItems] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);

  const load = () =>
    api.get<{ unread: number; notifications: Notification[] }>("/users/me/notifications")
      .then(res => { setItems(res.notifications); setUnread(res.unread); })
      .catch(() => {});

  useEffect(() => {
    load();
    const timer = setInterval(load, 60_000);
    return () => clearInterval(timer);
  }, []);

  const onOpenChange = (open: boolean) => {
    if (open && unread > 0) {
      setUnread(0);
      markAllRead();
    }
    if (!open) setItems(prev => prev.map(n => ({ ...n, read: true })));
  };

  return <BellView items={items} unread={unread} onOpenChange={onOpenChange} />;
}

function BellView({ items, unread, onOpenChange }: { items: Notification[]; unread: number; onOpenChange: (open: boolean) => void }) {
  return (
    <Popover onOpenChange={onOpenChange}>
      {/* Radix needs a ref on the trigger; the shared Button doesn't forward refs (React 18), so style the trigger directly */}
      <PopoverTrigger className={buttonVariants({ variant: "outline", size: "sm", className: "relative" })} aria-label="Notifications">
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="px-4 py-3 border-b font-semibold text-sm">Notifications</div>
        <div className="max-h-96 overflow-y-auto">
          {items.length === 0 && <p className="text-sm text-gray-500 text-center py-8">You're all caught up.</p>}
          {items.map(n => (
            <div key={n.id} className={`px-4 py-3 border-b last:border-0 ${n.read ? "" : "bg-green-50"}`}>
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-gray-900">{n.title}</p>
                <span className="text-[11px] text-gray-400 whitespace-nowrap">{n.time}</span>
              </div>
              <p className="text-xs text-gray-600 mt-0.5">{n.body}</p>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function timeAgo(value: Date | string) {
  const seconds = Math.max(0, (Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const units: [number, string][] = [[60, "minute"], [3600, "hour"], [86400, "day"], [604800, "week"]];
  let [size, name] = units[0];
  for (const unit of units) if (seconds >= unit[0]) [size, name] = unit;
  const count = Math.floor(seconds / size);
  return `${count} ${name}${count === 1 ? "" : "s"} ago`;
}
