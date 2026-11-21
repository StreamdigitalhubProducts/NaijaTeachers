import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { motion } from "motion/react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { ArrowLeft, CheckCircle2, Download, Loader2, LogIn, Star, XCircle } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api, dashboardPath, getSessionUser } from "../../lib/apiClient";
import { usePlatformConfig } from "../../lib/platform";
import { useCall, type CallRole } from "./live/useCall";
import Lobby, { type LobbyChoice } from "./live/Lobby";
import Room, { type Notice } from "./live/Room";
import type { ChatMsg } from "./live/SidePanel";
import { cx } from "./live/ui";
import "./live/call.css";

type Recording = { id: string; startedAt: string; durationSeconds: number; url: string };

/** The API opens the classroom this long before the start time */
const OPENS_BEFORE_MS = 15 * 60_000;

/**
 * A live lesson: lobby (device check) → classroom → ending screen.
 * Video runs on Daily (WebRTC) with our own interface; chat is saved on our server.
 */
export default function LiveSession() {
  const { id } = useParams();
  const { data: session, error: loadError, refetch } = useApi<any>(`/sessions/${id}`);
  const config = usePlatformConfig();
  const role: CallRole = session?.myRole ?? "student";

  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [canRecord, setCanRecord] = useState(false);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [requesting, setRequesting] = useState(false);
  const [now, setNow] = useState(Date.now());

  const notice = useCallback((text: string) => {
    const key = Date.now() + Math.random();
    setNotices(n => [...n.slice(-2), { key, text }]);
    setTimeout(() => setNotices(n => n.filter(x => x.key !== key)), 3500);
  }, []);

  // Chat is saved on the server; a ping over the call fetches new messages instantly, polling is the fallback
  const loadMessages = useCallback(() => api.get<{ messages: ChatMsg[] }>(`/sessions/${id}/messages`).then(r => setMessages(r.messages)).catch(() => undefined), [id]);
  const loadRecordings = useCallback(() => api.get<{ enabled: boolean; recordings: Recording[] }>(`/sessions/${id}/recordings`).then(r => { setRecordings(r.recordings); setCanRecord(r.enabled); }).catch(() => undefined), [id]);

  const call = useCall({ onChat: loadMessages, onNotice: notice });
  const inCall = call.state === "joined";

  useEffect(() => {
    if (!session) return;
    loadMessages();
    loadRecordings();
    const t = setInterval(loadMessages, inCall ? 15_000 : 8_000);
    return () => clearInterval(t);
  }, [session?.id, inCall, loadMessages, loadRecordings]);

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  // When the call drops (for example the teacher ended the lesson), refresh the session to show the right screen
  useEffect(() => { if (call.state === "left") { refetch(); loadRecordings(); } }, [call.state]);

  const join = async (choice: LobbyChoice) => {
    setJoinError(null);
    setRequesting(true);
    try {
      const room = await api.post<{ roomUrl: string; meetingToken: string; recording?: boolean }>(`/sessions/${id}/join`);
      setCanRecord(!!room.recording);
      await call.join({ url: room.roomUrl, token: room.meetingToken, role, ...choice });
    } catch (e: any) {
      setJoinError(e.message);
    } finally {
      setRequesting(false);
    }
  };

  const endLesson = async () => {
    try {
      await api.post(`/sessions/${id}/complete`); // the server closes the room, which disconnects everyone
      await call.leave();
      refetch();
    } catch (e: any) {
      notice(e.message);
    }
  };

  const sendChat = async (text: string) => {
    try {
      const r = await api.post<{ messages: ChatMsg[] }>(`/sessions/${id}/messages`, { text });
      setMessages(r.messages);
      call.pingChat();
      return true;
    } catch (e: any) {
      notice(e.message);
      return false;
    }
  };

  if (loadError) return <Shell><Centered icon={<XCircle className="h-10 w-10 text-rose-400" />} title="This lesson couldn't be opened" body={loadError.message} action={<BackButton role={getSessionUser()?.role} />} /></Shell>;
  if (!session) return <Shell><div className="flex flex-1 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-white/40" /></div></Shell>;

  if (inCall) {
    return <Room call={call} session={session} role={role} messages={messages} sendChat={sendChat} notices={notices} notice={notice} canRecord={canRecord} holdHours={config?.escrowHoldHours} endLesson={endLesson} />;
  }

  const status: string = session.status;
  const open = ["confirmed", "in_progress"].includes(status);
  const startsAt = new Date(session.startsAt);
  const opensAt = new Date(startsAt.getTime() - OPENS_BEFORE_MS);
  const holdHours = config?.escrowHoldHours;
  const other = role === "teacher" ? session.student : session.teacher;

  if (status === "completed") {
    return (
      <Shell>
        <Centered
          icon={<div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-400/15 ring-1 ring-emerald-400/30"><CheckCircle2 className="h-8 w-8 text-emerald-400" /></div>}
          title="Lesson complete"
          body={role === "teacher"
            ? `Well done. Your earnings for this lesson are released ${holdHours ? `${holdHours} hours` : "shortly"} after completion, unless the family raises a problem.`
            : `Thanks for learning with ${session.teacher}. A quick review helps other families find great teachers.`}
          action={
            <div className="flex flex-col items-center gap-4">
              <div className="flex flex-wrap justify-center gap-3">
                {role !== "teacher" && (
                  <Link to={`/teacher/${session.teacherId}`} className="inline-flex h-11 items-center gap-2 rounded-2xl bg-emerald-400 px-5 text-sm font-semibold text-zinc-950 hover:bg-emerald-300"><Star className="h-4 w-4" />Review {session.teacher.split(" ")[0]}</Link>
                )}
                <BackButton role={role} />
              </div>
              {recordings.length > 0 && <RecordingList items={recordings} />}
            </div>
          }
        />
      </Shell>
    );
  }
  if (!open) {
    return <Shell><Centered icon={<XCircle className="h-10 w-10 text-white/40" />} title={`This lesson is ${status.replace("_", " ")}`} body="The classroom is closed." action={<BackButton role={role} />} /></Shell>;
  }

  if (call.state === "left") {
    return (
      <Shell>
        <Centered icon={<div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.06]"><LogIn className="h-7 w-7 text-white/70" /></div>}
          title={call.error ? "You're out of the lesson" : "You left the lesson"}
          body={call.error ?? `The lesson is still running${role === "teacher" ? ". End it from inside the classroom when you're done." : "."}`}
          action={<div className="flex gap-3"><button onClick={call.reset} className="inline-flex h-11 items-center rounded-2xl bg-emerald-400 px-5 text-sm font-semibold text-zinc-950 hover:bg-emerald-300">Rejoin</button><BackButton role={role} /></div>} />
      </Shell>
    );
  }

  return (
    <Shell>
      <header className="flex items-center justify-between px-4 py-4 sm:px-8">
        <BrandLink role={role} />
        {now < startsAt.getTime() && <span className="rounded-full bg-white/[0.06] px-3 py-1.5 text-xs text-white/60">Starts {startsAt.toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" })}</span>}
      </header>
      <div className="flex flex-1 items-center">
        <Lobby
          role={role} myName={role === "teacher" ? session.teacher : role === "parent" ? session.parent : session.student}
          title={`${session.subject} lesson`} withWhom={role === "parent" ? `${session.teacher} and ${session.student}` : other}
          startsAt={startsAt} durationLabel={session.duration} opensAt={opensAt} open={now >= opensAt.getTime()}
          joining={requesting || call.state === "joining"} error={joinError ?? call.error} onJoin={join}
        />
      </div>
    </Shell>
  );
}

// ── Building blocks ──────────────────────────────────────────────────────────

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <Tooltip.Provider>
      <div className="call-root fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#0a0d0c] text-white">
        <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(16,185,129,0.12),transparent)]" />
        <div className="relative flex min-h-full flex-1 flex-col">{children}</div>
      </div>
    </Tooltip.Provider>
  );
}

function Centered({ icon, title, body, action }: { icon: React.ReactNode; title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex max-w-md flex-col items-center text-center">
        <div className="mb-5">{icon}</div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 leading-relaxed text-white/60">{body}</p>
        {action && <div className="mt-7">{action}</div>}
      </motion.div>
    </div>
  );
}

function BrandLink({ role }: { role: string }) {
  return (
    <Link to={dashboardPath(role)} className="inline-flex items-center gap-2 rounded-full px-2 py-1 text-sm text-white/60 transition hover:text-white">
      <ArrowLeft className="h-4 w-4" />Dashboard
    </Link>
  );
}

function BackButton({ role }: { role?: string }) {
  return <Link to={dashboardPath(role)} className="inline-flex h-11 items-center rounded-2xl bg-white/[0.08] px-5 text-sm font-semibold text-white hover:bg-white/[0.14]">Back to dashboard</Link>;
}

function RecordingList({ items }: { items: Recording[] }) {
  return (
    <div className="w-full max-w-sm rounded-2xl bg-white/[0.04] p-4 text-left ring-1 ring-white/10">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/40">Recordings</p>
      {items.map((r, i) => (
        <a key={r.id} href={r.url} target="_blank" rel="noreferrer" className={cx("flex items-center justify-between rounded-xl px-2 py-2 text-sm text-white hover:bg-white/[0.06]")}>
          <span>Part {i + 1} · {Math.max(1, Math.round(r.durationSeconds / 60))} min</span><Download className="h-4 w-4 text-white/50" />
        </a>
      ))}
    </div>
  );
}
