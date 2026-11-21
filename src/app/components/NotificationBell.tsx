import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { buttonVariants } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { api } from "../../lib/apiClient";

type Notification = { id: string; title: string; body: string; read: boolean; time: string };

/** In-app notifications (admin messages, bookings, payouts, verification results). Polls every minute. */
export default function NotificationBell() {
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
      api.post("/users/me/notifications/read").catch(() => {});
    }
    if (!open) setItems(prev => prev.map(n => ({ ...n, read: true })));
  };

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
