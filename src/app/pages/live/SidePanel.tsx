import { useEffect, useRef, useState } from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { X, SendHorizontal, Lock, Mic, MicOff, Video, VideoOff, Hand, MoreVertical, UserX, BookOpen, Clock, CalendarDays, Eye, ShieldCheck } from "lucide-react";
import { Avatar, RoleChip, cx } from "./ui";
import type { Call, CallRole, Person } from "./useCall";

export type ChatMsg = { id: string; from: string; name: string; text: string; mine: boolean; at?: string };
export type Tab = "chat" | "people" | "info";

type Props = {
  tab: Tab;
  setTab: (t: Tab) => void;
  onClose: () => void;
  role: CallRole;
  call: Call;
  inCall: boolean;
  messages: ChatMsg[];
  canChat: boolean;
  chatClosedReason: string;
  onSend: (text: string) => Promise<boolean>;
  session: any;
};

export default function SidePanel(p: Props) {
  return (
    <aside className="flex h-full w-full flex-col overflow-hidden rounded-3xl bg-zinc-900/80 ring-1 ring-white/[0.08] backdrop-blur-xl">
      <div className="flex items-center gap-1 border-b border-white/[0.06] p-2">
        {(["chat", "people", "info"] as Tab[]).map(t => (
          <button key={t} onClick={() => p.setTab(t)}
            className={cx("flex-1 rounded-xl px-3 py-2 text-sm font-medium capitalize transition", p.tab === t ? "bg-white/[0.08] text-white" : "text-white/50 hover:text-white/80")}>
            {t === "people" ? `People${p.inCall ? ` · ${p.call.people.length}` : ""}` : t === "info" ? "Lesson" : "Chat"}
          </button>
        ))}
        <button onClick={p.onClose} aria-label="Close panel" className="ml-1 flex h-9 w-9 items-center justify-center rounded-xl text-white/50 transition hover:bg-white/[0.08] hover:text-white"><X className="h-4 w-4" /></button>
      </div>
      {p.tab === "chat" && <Chat {...p} />}
      {p.tab === "people" && <People {...p} />}
      {p.tab === "info" && <Info session={p.session} role={p.role} />}
    </aside>
  );
}

function Chat({ messages, canChat, chatClosedReason, onSend, role }: Props) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [messages.length]);

  const send = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setDraft("");
    if (!(await onSend(text))) setDraft(text);
    setSending(false);
  };

  return (
    <>
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        <div className="flex items-center gap-2 rounded-xl bg-white/[0.04] px-3 py-2 text-[11px] text-white/50">
          <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0 text-emerald-400" />
          Messages are saved with the lesson{role === "parent" ? "." : " and visible to the parent."}
        </div>
        {messages.length === 0 && (
          <div className="flex flex-col items-center py-10 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05]"><SendHorizontal className="h-5 w-5 text-white/40" /></div>
            <p className="text-sm font-medium text-white/80">No messages yet</p>
            <p className="mt-1 max-w-[220px] text-xs text-white/45">Share links, homework or questions here. Everyone in the lesson can read them.</p>
          </div>
        )}
        {messages.map((m, i) => {
          const prev = messages[i - 1];
          const grouped = prev && prev.name === m.name;
          return (
            <div key={m.id} className={cx("flex flex-col", m.mine ? "items-end" : "items-start", grouped && "-mt-2")}>
              {!grouped && (
                <div className={cx("mb-1 flex items-center gap-1.5 px-1 text-[11px]", m.mine && "flex-row-reverse")}>
                  <span className="font-medium text-white/70">{m.mine ? "You" : m.name}</span>
                  <span className="text-white/35">{m.from}</span>
                  {m.at && <span className="text-white/30">· {new Date(m.at).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" })}</span>}
                </div>
              )}
              <div className={cx("max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm leading-relaxed", m.mine ? "rounded-br-md bg-emerald-500 text-zinc-950" : "rounded-bl-md bg-white/[0.07] text-white")}>
                {linkify(m.text)}
              </div>
            </div>
          );
        })}
        <div ref={end} />
      </div>
      <div className="border-t border-white/[0.06] p-3">
        {canChat ? (
          <div className="flex items-end gap-2 rounded-2xl bg-white/[0.05] p-1.5 ring-1 ring-white/10 focus-within:ring-emerald-400/50">
            <textarea
              value={draft} onChange={e => setDraft(e.target.value)} rows={1} maxLength={2000}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder="Write a message…"
              className="max-h-28 min-h-[40px] flex-1 resize-none bg-transparent px-2.5 py-2 text-sm text-white outline-none placeholder:text-white/35"
            />
            <button onClick={send} disabled={!draft.trim() || sending} aria-label="Send message"
              className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-400 text-zinc-950 transition hover:bg-emerald-300 disabled:bg-white/10 disabled:text-white/30">
              <SendHorizontal className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-2xl bg-white/[0.04] px-4 py-3 text-xs text-white/50"><Lock className="h-3.5 w-3.5" />{chatClosedReason}</div>
        )}
      </div>
    </>
  );
}

function People({ call, role, inCall }: Props) {
  if (!inCall) return <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-white/45">Join the lesson to see who's here.</div>;
  const host = role === "teacher";
  const order: CallRole[] = ["teacher", "student", "parent", "guest"];
  const people = [...call.people].sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role));
  const hands = people.filter(p => p.hand);
  return (
    <div className="flex-1 overflow-y-auto p-3">
      {hands.length > 0 && (
        <div className="mb-3 rounded-2xl bg-amber-400/10 p-3 ring-1 ring-amber-400/25">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-amber-200"><Hand className="h-3.5 w-3.5" />Raised hands</p>
          {hands.map(h => (
            <div key={h.id} className="flex items-center justify-between py-1 text-sm text-white">
              <span>{h.local ? "You" : h.name}</span>
              {host && !h.local && <button onClick={() => call.lowerHand(h.id)} className="rounded-lg px-2 py-1 text-xs text-amber-200 hover:bg-amber-400/15">Lower</button>}
            </div>
          ))}
        </div>
      )}
      <ul className="space-y-1">
        {people.map(p => <PersonRow key={p.id} person={p} host={host} call={call} />)}
      </ul>
    </div>
  );
}

function PersonRow({ person: p, host, call }: { person: Person; host: boolean; call: Call }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <li className="group flex items-center gap-3 rounded-2xl px-2 py-2 hover:bg-white/[0.04]">
      <Avatar name={p.name} role={p.role} size={36} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-sm font-medium text-white">{p.name}{p.local && <span className="text-white/45"> (You)</span>}</span>
          {p.hand && <Hand className="h-3.5 w-3.5 flex-shrink-0 text-amber-400" />}
        </div>
        <div className="mt-0.5 flex items-center gap-1.5">
          <RoleChip role={p.role} className="!py-0 !text-[9px]" />
          {!p.canSend && <span className="inline-flex items-center gap-1 text-[11px] text-white/40"><Eye className="h-3 w-3" />Watching</span>}
        </div>
      </div>
      {p.canSend && (
        <div className="flex items-center gap-1.5 text-white/50">
          {p.audio ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4 text-rose-400" />}
          {p.video ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4 text-rose-400" />}
        </div>
      )}
      {host && !p.local && (
        <Menu.Root onOpenChange={o => !o && setConfirm(false)}>
          <Menu.Trigger asChild>
            <button aria-label={`Options for ${p.name}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-white/50 hover:bg-white/10 hover:text-white"><MoreVertical className="h-4 w-4" /></button>
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Content align="end" sideOffset={6} className="z-[70] min-w-[220px] rounded-2xl bg-zinc-900/95 p-1.5 text-sm text-white shadow-2xl ring-1 ring-white/10 backdrop-blur-xl">
              <Menu.Item disabled={!p.audio} onSelect={() => call.muteParticipant(p.id)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 outline-none data-[highlighted]:bg-white/[0.08] data-[disabled]:opacity-40"><MicOff className="h-4 w-4 text-white/60" />Mute</Menu.Item>
              <Menu.Item disabled={!p.video} onSelect={() => call.stopParticipantVideo(p.id)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 outline-none data-[highlighted]:bg-white/[0.08] data-[disabled]:opacity-40"><VideoOff className="h-4 w-4 text-white/60" />Turn off camera</Menu.Item>
              {p.hand && <Menu.Item onSelect={() => call.lowerHand(p.id)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 outline-none data-[highlighted]:bg-white/[0.08]"><Hand className="h-4 w-4 text-white/60" />Lower hand</Menu.Item>}
              <Menu.Separator className="my-1 h-px bg-white/10" />
              <Menu.Item onSelect={e => { if (!confirm) { e.preventDefault(); setConfirm(true); } else call.removeParticipant(p.id); }}
                className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-rose-300 outline-none data-[highlighted]:bg-rose-500/15">
                <UserX className="h-4 w-4" />{confirm ? `Click again to remove ${p.name.split(" ")[0]}` : "Remove from lesson"}
              </Menu.Item>
            </Menu.Content>
          </Menu.Portal>
        </Menu.Root>
      )}
    </li>
  );
}

function Info({ session, role }: { session: any; role: CallRole }) {
  const start = new Date(session.startsAt);
  const rows = [
    { icon: <BookOpen className="h-4 w-4" />, label: "Subject", value: session.subject },
    { icon: <CalendarDays className="h-4 w-4" />, label: "Date", value: start.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long" }) },
    { icon: <Clock className="h-4 w-4" />, label: "Time", value: `${start.toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" })} · ${session.duration}` },
  ];
  const people: { name: string; role: CallRole }[] = [
    { name: session.teacher, role: "teacher" }, { name: session.student, role: "student" }, { name: session.parent, role: "parent" },
  ];
  return (
    <div className="flex-1 space-y-5 overflow-y-auto p-4">
      <div className="space-y-3">
        {rows.map(r => (
          <div key={r.label} className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.05] text-white/50">{r.icon}</span>
            <div><div className="text-[11px] uppercase tracking-wider text-white/40">{r.label}</div><div className="text-sm text-white">{r.value}</div></div>
          </div>
        ))}
      </div>
      {session.notes && (
        <div className="rounded-2xl bg-white/[0.04] p-4">
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-white/40">What to cover</div>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-white/85">{session.notes}</p>
        </div>
      )}
      <div>
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/40">Booked for</div>
        <div className="space-y-2">
          {people.map(p => (
            <div key={p.role} className="flex items-center gap-3">
              <Avatar name={p.name} role={p.role} size={32} />
              <span className="flex-1 text-sm text-white">{p.name}</span>
              <RoleChip role={p.role} />
            </div>
          ))}
        </div>
      </div>
      {role === "teacher" && (
        <p className="rounded-2xl bg-emerald-400/[0.07] p-3 text-xs leading-relaxed text-emerald-100/80 ring-1 ring-emerald-400/20">
          You're the host: you can mute people, turn off cameras or remove someone from the People tab. Ending the lesson closes the classroom for everyone.
        </p>
      )}
    </div>
  );
}

/** Turns URLs in chat into links */
function linkify(text: string) {
  return text.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
    /^https?:\/\//.test(part) ? <a key={i} href={part} target="_blank" rel="noreferrer noopener" className="underline underline-offset-2">{part}</a> : part,
  );
}
