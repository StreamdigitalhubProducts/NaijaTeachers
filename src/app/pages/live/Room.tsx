import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import * as Tooltip from "@radix-ui/react-tooltip";
import * as Dialog from "@radix-ui/react-dialog";
import { Circle, Eye, GraduationCap, Loader2, PanelRight } from "lucide-react";
import Stage, { RemoteAudio, type Layout } from "./Stage";
import Controls from "./Controls";
import SidePanel, { type ChatMsg, type Tab } from "./SidePanel";
import { SignalBars, Tip } from "./ui";
import type { Call, CallRole } from "./useCall";

export type Notice = { key: number; text: string };

type Props = {
  call: Call;
  session: any;
  role: CallRole;
  messages: ChatMsg[];
  sendChat: (text: string) => Promise<boolean>;
  notices: Notice[];
  notice: (text: string) => void;
  canRecord: boolean;
  holdHours?: number;
  /** Teacher: marks the lesson complete (the server then closes the room for everyone) */
  endLesson: () => Promise<void>;
};

/** The classroom while connected: top bar, video stage, side panel and controls */
export default function Room({ call, session, role, messages, sendChat, notices, notice, canRecord, holdHours, endLesson }: Props) {
  const [panelOpen, setPanelOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("chat");
  const [layout, setLayout] = useState<Layout>("auto");
  const [fullscreen, setFullscreen] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [ending, setEnding] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [seen, setSeen] = useState(messages.length);
  const root = useRef<HTMLDivElement>(null);

  const chatVisible = panelOpen && tab === "chat";
  useEffect(() => { if (chatVisible) setSeen(messages.length); }, [chatVisible, messages.length]);
  const mineLast = messages[messages.length - 1]?.mine;
  useEffect(() => { if (mineLast) setSeen(messages.length); }, [mineLast, messages.length]);
  const unread = Math.max(0, messages.length - seen);

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  const startsAt = new Date(session.startsAt).getTime();
  const endsAt = new Date(session.endsAt).getTime();

  // Gentle warnings as the booked time runs out
  const warned = useRef(new Set<number>());
  useEffect(() => {
    const left = endsAt - now;
    for (const min of [10, 5, 1]) {
      if (left <= min * 60_000 && left > min * 60_000 - 5000 && !warned.current.has(min)) {
        warned.current.add(min);
        notice(`${min} minute${min > 1 ? "s" : ""} left in this lesson`);
      }
    }
  }, [now, endsAt, notice]);

  const togglePanel = (t: "chat" | "people") => {
    if (panelOpen && tab === t) setPanelOpen(false);
    else { setTab(t); setPanelOpen(true); }
  };
  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else root.current?.requestFullscreen?.();
  };
  useEffect(() => {
    const f = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, []);

  // Keyboard shortcuts (ignored while typing)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || el.closest("input, textarea, select, [contenteditable], [role=dialog]")) return;
      const k = e.key.toLowerCase();
      const sender = role !== "parent";
      if (k === "m" && sender) call.toggleAudio();
      else if (k === "v" && sender) call.toggleVideo();
      else if (k === "s" && sender) call.toggleScreen();
      else if (k === "h" && sender) call.toggleHand();
      else if (k === "c") togglePanel("chat");
      else if (k === "p") togglePanel("people");
      else if (k === "f") toggleFullscreen();
      else if (k === "?") setShortcutsOpen(true);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const confirmAndEnd = async () => {
    setEnding(true);
    try { await endLesson(); setConfirmEnd(false); } finally { setEnding(false); }
  };

  const elapsed = Math.max(0, Math.floor((now - startsAt) / 1000));
  const total = Math.max(1, (endsAt - startsAt) / 1000);
  const remaining = Math.max(0, Math.ceil((endsAt - now) / 60_000));
  const clock = now < startsAt ? `Starts in ${Math.ceil((startsAt - now) / 60_000)} min` : `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;
  const progress = Math.min(1, elapsed / total);
  const other = role === "teacher" ? session.student : session.teacher;
  const watchers = call.people.filter(p => !p.canSend && !p.local);
  const time = (t: number) => new Date(t).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });

  return (
    <Tooltip.Provider>
      <div ref={root} className="call-root fixed inset-0 z-50 flex flex-col bg-[#0a0d0c] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(16,185,129,0.10),transparent)]" />
        <RemoteAudio people={call.people} />

        {/* Top bar */}
        <header className="relative flex items-center gap-3 px-3 pt-3 sm:px-5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="hidden h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 ring-1 ring-emerald-400/30 sm:flex"><GraduationCap className="h-5 w-5 text-emerald-300" /></div>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold sm:text-base">{session.subject} lesson</h1>
              <p className="truncate text-xs text-white/50">{role === "parent" ? `${session.teacher} with ${session.student}` : `with ${other}`}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {call.recording && <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/30"><Circle className="h-2.5 w-2.5 animate-pulse fill-current" />REC</span>}
            {role === "parent" && <span className="hidden items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1.5 text-xs font-medium text-violet-200 ring-1 ring-violet-400/30 sm:inline-flex"><Eye className="h-3.5 w-3.5" />Supervising</span>}
            {watchers.length > 0 && (
              <Tip label={`${watchers.map(w => w.name).join(", ")} ${watchers.length > 1 ? "are" : "is"} watching (camera and mic off)`} side="bottom">
                <span className="hidden items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1.5 text-xs font-medium text-violet-200 ring-1 ring-violet-400/30 md:inline-flex"><Eye className="h-3.5 w-3.5" />{watchers.length === 1 ? `${watchers[0].name.split(" ")[0]} is watching` : `${watchers.length} watching`}</span>
              </Tip>
            )}
            <Tip label={`${remaining} min left · ends ${time(endsAt)}`} side="bottom">
              <div className="relative overflow-hidden rounded-full bg-white/[0.06] px-3.5 py-1.5 ring-1 ring-white/10">
                <div className="absolute inset-y-0 left-0 bg-emerald-400/15 transition-[width] duration-1000" style={{ width: `${progress * 100}%` }} />
                <span className="relative flex items-center gap-2 font-mono text-xs tabular-nums sm:text-sm">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />{clock}<span className="hidden text-white/40 sm:inline">/ {session.duration}</span>
                </span>
              </div>
            </Tip>
            <Tip label={call.network === "good" ? "Connection is good" : call.network === "low" ? "Connection is unstable" : "Connection is poor"} side="bottom">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] ring-1 ring-white/10"><SignalBars quality={call.network} /></span>
            </Tip>
            <Tip label={panelOpen ? "Hide panel" : "Lesson details"} side="bottom">
              <button onClick={() => { if (panelOpen) setPanelOpen(false); else { setTab("info"); setPanelOpen(true); } }} className="hidden h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-white/70 ring-1 ring-white/10 hover:text-white lg:flex" aria-label="Toggle panel"><PanelRight className="h-4 w-4" /></button>
            </Tip>
          </div>
        </header>

        {/* Stage + panel */}
        <main className="relative flex min-h-0 flex-1 gap-3 p-3 sm:px-5">
          <div className="relative min-w-0 flex-1">
            <Stage people={call.people} speakerId={call.speakerId} layout={layout} waitingFor={role === "teacher" ? session.student : session.teacher} reactions={call.reactions} network={call.network} onStopShare={call.toggleScreen} />
            <div className="pointer-events-none absolute inset-x-0 bottom-4 flex flex-col items-center gap-2">
              <AnimatePresence>
                {notices.map(n => (
                  <motion.div key={n.key} initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }}
                    className="rounded-full bg-zinc-900/90 px-4 py-2 text-sm text-white shadow-xl ring-1 ring-white/10 backdrop-blur">{n.text}</motion.div>
                ))}
              </AnimatePresence>
            </div>
            {call.deviceError && (
              <div className="absolute inset-x-3 top-3 z-10 mx-auto flex max-w-xl items-start gap-3 rounded-2xl bg-amber-950/90 p-3 text-sm text-amber-100 ring-1 ring-amber-400/30 backdrop-blur">
                <span className="flex-1">{call.deviceError}</span>
                <button onClick={call.clearDeviceError} className="text-amber-200/70 hover:text-amber-100" aria-label="Dismiss">✕</button>
              </div>
            )}
          </div>
          <AnimatePresence>
            {panelOpen && (
              <motion.div
                initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ type: "spring", damping: 28, stiffness: 300 }}
                className="absolute inset-3 z-20 sm:inset-auto sm:bottom-3 sm:right-5 sm:top-3 sm:w-[360px] lg:static lg:w-[360px] lg:flex-shrink-0"
              >
                <SidePanel
                  tab={tab} setTab={setTab} onClose={() => setPanelOpen(false)} role={role} call={call} inCall
                  messages={messages} canChat={role !== "parent"} chatClosedReason="Parents can read the chat but not post in it"
                  onSend={sendChat} session={session}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <Controls
          call={call} role={role} panel={panelOpen && tab !== "info" ? tab : null} togglePanel={togglePanel} unread={unread}
          layout={layout} setLayout={setLayout} fullscreen={fullscreen} toggleFullscreen={toggleFullscreen} canRecord={role === "teacher" && canRecord}
          onLeave={() => call.leave()} onEnd={() => setConfirmEnd(true)} onShowShortcuts={() => setShortcutsOpen(true)}
        />

        <Dialog.Root open={confirmEnd} onOpenChange={setConfirmEnd}>
          <Dialog.Portal container={root.current}>
            <Dialog.Overlay className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm" />
            <Dialog.Content className="fixed left-1/2 top-1/2 z-[91] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-zinc-900 p-6 text-white shadow-2xl ring-1 ring-white/10">
              <Dialog.Title className="text-lg font-semibold">End the lesson for everyone?</Dialog.Title>
              <Dialog.Description className="mt-2 text-sm leading-relaxed text-white/60">
                {session.student}{call.people.some(p => p.role === "parent") ? " and their parent" : ""} will be disconnected and the lesson marked complete.
                {holdHours ? ` Your earnings are released after ${holdHours} hours.` : ""}
                {remaining > 5 ? ` There are still ${remaining} minutes booked.` : ""}
              </Dialog.Description>
              <div className="mt-6 flex justify-end gap-3">
                <Dialog.Close className="h-11 rounded-2xl bg-white/[0.08] px-5 text-sm font-semibold hover:bg-white/[0.14]">Keep teaching</Dialog.Close>
                <button onClick={confirmAndEnd} disabled={ending} className="inline-flex h-11 items-center gap-2 rounded-2xl bg-rose-600 px-5 text-sm font-semibold hover:bg-rose-500 disabled:opacity-60">
                  {ending && <Loader2 className="h-4 w-4 animate-spin" />}End lesson
                </button>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>

        <Dialog.Root open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
          <Dialog.Portal container={root.current}>
            <Dialog.Overlay className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm" />
            <Dialog.Content className="fixed left-1/2 top-1/2 z-[91] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-zinc-900 p-6 text-white shadow-2xl ring-1 ring-white/10">
              <Dialog.Title className="mb-4 text-lg font-semibold">Keyboard shortcuts</Dialog.Title>
              <Dialog.Description className="sr-only">Keys you can press during the lesson</Dialog.Description>
              <dl className="space-y-2.5 text-sm">
                {[["M", "Mute / unmute"], ["V", "Camera on / off"], ["S", "Share screen"], ["H", "Raise / lower hand"], ["C", "Chat"], ["P", "People"], ["F", "Full screen"], ["?", "This list"]].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between"><dt className="text-white/70">{v}</dt><dd><kbd className="rounded-lg bg-white/10 px-2 py-1 font-mono text-xs">{k}</kbd></dd></div>
                ))}
              </dl>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </Tooltip.Provider>
  );
}
