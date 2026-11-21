import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Video, VideoOff, Sparkles, AudioLines, Eye, Clock, ShieldCheck, Loader2, AlertCircle, Volume2, Camera } from "lucide-react";
import { Avatar, cx } from "./ui";
import { DEVICE_ERRORS, type CallRole } from "./useCall";

export type LobbyChoice = { audio: boolean; video: boolean; cameraId?: string; micId?: string; blur: boolean; noiseCancellation: boolean };

type Props = {
  role: CallRole;
  myName: string;
  title: string;
  withWhom: string;
  startsAt: Date;
  durationLabel: string;
  opensAt: Date;
  open: boolean;
  joining: boolean;
  error?: string | null;
  onJoin: (choice: LobbyChoice) => void;
};

const STORE_KEY = "nt:lobby";
function loadPrefs(): Partial<LobbyChoice> {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) ?? "{}"); } catch { return {}; }
}

/**
 * Pre-join screen: camera preview, live microphone level, device pickers and background/noise options,
 * so problems are found before the lesson rather than in front of the class. Choices are remembered.
 */
export default function Lobby(p: Props) {
  const saved = useRef(loadPrefs()).current;
  const sender = p.role !== "parent";
  const [audio, setAudio] = useState(saved.audio ?? true);
  const [video, setVideo] = useState(saved.video ?? true);
  const [blur, setBlur] = useState(saved.blur ?? false);
  const [noise, setNoise] = useState(saved.noiseCancellation ?? true);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [mics, setMics] = useState<MediaDeviceInfo[]>([]);
  const [cameraId, setCameraId] = useState<string | undefined>(saved.cameraId);
  const [micId, setMicId] = useState<string | undefined>(saved.micId);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [level, setLevel] = useState(0);
  const [starting, setStarting] = useState(sender);
  const videoEl = useRef<HTMLVideoElement>(null);

  // Open the chosen camera/mic for the preview
  useEffect(() => {
    if (!sender) return;
    let cancelled = false;
    let s: MediaStream | null = null;
    setStarting(true);
    (async () => {
      try {
        s = await navigator.mediaDevices.getUserMedia({
          video: { deviceId: cameraId ? { exact: cameraId } : undefined, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: { deviceId: micId ? { exact: micId } : undefined, echoCancellation: true, noiseSuppression: true },
        });
        if (cancelled) { s.getTracks().forEach(t => t.stop()); return; }
        setMediaError(null);
        setStream(s);
        const list = await navigator.mediaDevices.enumerateDevices();
        setCameras(list.filter(d => d.kind === "videoinput"));
        setMics(list.filter(d => d.kind === "audioinput"));
      } catch (e: any) {
        if (cancelled) return;
        // A remembered device that is gone: fall back to the default
        if (e?.name === "OverconstrainedError" && (cameraId || micId)) { setCameraId(undefined); setMicId(undefined); return; }
        setMediaError(
          e?.name === "NotAllowedError" ? DEVICE_ERRORS.permissions
          : e?.name === "NotFoundError" ? DEVICE_ERRORS["not-found"]
          : e?.name === "NotReadableError" ? DEVICE_ERRORS["cam-mic-in-use"]
          : "Your camera or microphone couldn't start. You can still join with them off.",
        );
        setStream(null);
      } finally {
        if (!cancelled) setStarting(false);
      }
    })();
    return () => { cancelled = true; s?.getTracks().forEach(t => t.stop()); };
  }, [sender, cameraId, micId]);

  useEffect(() => { if (videoEl.current) videoEl.current.srcObject = stream; }, [stream, video]);
  useEffect(() => { stream?.getVideoTracks().forEach(t => (t.enabled = video)); }, [stream, video]);
  useEffect(() => { stream?.getAudioTracks().forEach(t => (t.enabled = audio)); }, [stream, audio]);

  // Live microphone level
  useEffect(() => {
    const track = stream?.getAudioTracks()[0];
    if (!track) return;
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    ctx.createMediaStreamSource(new MediaStream([track])).connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    let raf = 0;
    const tick = () => {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (const v of data) sum += ((v - 128) / 128) ** 2;
      setLevel(Math.min(1, Math.sqrt(sum / data.length) * 4));
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); ctx.close(); };
  }, [stream]);

  const join = () => {
    const choice: LobbyChoice = { audio, video, cameraId, micId, blur, noiseCancellation: noise };
    try { localStorage.setItem(STORE_KEY, JSON.stringify(choice)); } catch { /* private mode */ }
    // Release the preview so the call can open the same devices
    stream?.getTracks().forEach(t => t.stop());
    p.onJoin(choice);
  };

  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const [joinStarted, setJoinStarted] = useState(0);
  useEffect(() => { setJoinStarted(p.joining ? Date.now() : 0); }, [p.joining]);
  const slow = p.joining && joinStarted > 0 && now - joinStarted > 8000;
  const time = (d: Date) => d.toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });
  const untilOpen = Math.max(0, p.opensAt.getTime() - now);

  return (
    <div className="mx-auto grid w-full max-w-6xl items-center gap-8 px-4 py-8 lg:grid-cols-[1.35fr_1fr] lg:py-12">
      {/* Preview */}
      <div>
        {sender ? (
          <div className="relative aspect-video overflow-hidden rounded-3xl bg-zinc-900 shadow-2xl shadow-black/40 ring-1 ring-white/10">
            {stream && video ? (
              <video ref={videoEl} autoPlay playsInline muted className="h-full w-full -scale-x-100 object-cover" />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.12),transparent_70%)]">
                {starting ? <Loader2 className="h-8 w-8 animate-spin text-white/50" /> : <Avatar name={p.myName} role={p.role} size={96} />}
                <p className="text-sm text-white/60">{starting ? "Starting your camera…" : video ? "Camera unavailable" : "Your camera is off"}</p>
              </div>
            )}
            {blur && stream && video && (
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1 text-xs text-white/90 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />Background blur turns on when you join
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-black/70 to-transparent p-4">
              <span className="truncate text-sm font-medium text-white">{p.myName}</span>
              <div className="flex items-center gap-2">
                <PreviewToggle on={audio} onClick={() => setAudio(a => !a)} onIcon={<Mic />} offIcon={<MicOff />} label={audio ? "Turn microphone off" : "Turn microphone on"} />
                <PreviewToggle on={video} onClick={() => setVideo(v => !v)} onIcon={<Video />} offIcon={<VideoOff />} label={video ? "Turn camera off" : "Turn camera on"} />
              </div>
            </div>
          </div>
        ) : (
          <div className="relative flex aspect-video flex-col items-center justify-center gap-4 overflow-hidden rounded-3xl bg-zinc-900 p-8 text-center ring-1 ring-white/10">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.18),transparent_60%)]" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/15 ring-1 ring-violet-400/30"><Eye className="h-8 w-8 text-violet-300" /></div>
            <div className="relative max-w-sm">
              <h3 className="text-lg font-semibold text-white">You're joining as a supervising parent</h3>
              <p className="mt-1 text-sm leading-relaxed text-white/60">You'll see and hear the whole lesson and can read the class chat. Your camera and microphone stay off so your child can focus.</p>
            </div>
          </div>
        )}

        {sender && (
          <div className="mt-4 flex items-center gap-3 px-1">
            <AudioLines className={cx("h-4 w-4 flex-shrink-0", audio ? "text-emerald-400" : "text-white/30")} />
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-[width] duration-75" style={{ width: `${audio ? Math.round(level * 100) : 0}%` }} />
            </div>
            <span className="w-28 text-right text-xs text-white/50">{!stream ? "Mic unavailable" : !audio ? "Mic is off" : level > 0.08 ? "We can hear you" : "Say something…"}</span>
          </div>
        )}
        {mediaError && (
          <div className="mt-4 flex items-start gap-3 rounded-2xl bg-amber-500/10 p-4 text-sm text-amber-200 ring-1 ring-amber-400/25">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" /><span>{mediaError}</span>
          </div>
        )}
      </div>

      {/* Join card */}
      <div className="rounded-3xl bg-white/[0.04] p-6 ring-1 ring-white/10 backdrop-blur sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">{p.open ? "Classroom is open" : "Getting ready"}</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{p.title}</h1>
        <p className="mt-1 text-white/60">with {p.withWhom}</p>
        <div className="mt-5 flex flex-wrap gap-2 text-xs text-white/70">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-1.5"><Clock className="h-3.5 w-3.5" />{time(p.startsAt)} · {p.durationLabel}</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-1.5"><ShieldCheck className="h-3.5 w-3.5" />Private classroom</span>
        </div>

        {sender && (
          <div className="mt-6 space-y-3">
            <DeviceSelect icon={<Camera className="h-4 w-4" />} label="Camera" value={cameraId} devices={cameras} onChange={setCameraId} />
            <DeviceSelect icon={<Mic className="h-4 w-4" />} label="Microphone" value={micId} devices={mics} onChange={setMicId} />
            <div className="grid grid-cols-2 gap-3 pt-1">
              <OptionToggle icon={<Sparkles className="h-4 w-4" />} label="Blur" on={blur} onChange={setBlur} />
              <OptionToggle icon={<Volume2 className="h-4 w-4" />} label="Noise filter" on={noise} onChange={setNoise} />
            </div>
          </div>
        )}

        {p.error && (
          <div className="mt-5 flex items-start gap-3 rounded-2xl bg-rose-500/10 p-4 text-sm text-rose-200 ring-1 ring-rose-400/25">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" /><span>{p.error}</span>
          </div>
        )}

        <button
          onClick={join}
          disabled={!p.open || p.joining}
          className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-400 text-[15px] font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-300 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/50 disabled:shadow-none"
        >
          {p.joining ? <><Loader2 className="h-4 w-4 animate-spin" />Joining…</> : !p.open ? <>Opens at {time(p.opensAt)}</> : p.error ? "Try again" : sender ? "Join lesson" : "Join to supervise"}
        </button>
        <p className="mt-3 text-center text-xs text-white/45">
          {slow ? "Still connecting… this can take a little longer on a slow network." : !p.open ? `The classroom opens 15 minutes before the start, in ${countdown(untilOpen)}. Keep this page open.` : sender ? "Joining as " + p.myName : "Your camera and microphone stay off"}
        </p>
      </div>
    </div>
  );
}

function countdown(ms: number) {
  const s = Math.ceil(ms / 1000), d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${m}m`;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

function PreviewToggle({ on, onClick, onIcon, offIcon, label }: { on: boolean; onClick: () => void; onIcon: React.ReactNode; offIcon: React.ReactNode; label: string }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className={cx("flex h-11 w-11 items-center justify-center rounded-full backdrop-blur transition active:scale-95 [&_svg]:h-5 [&_svg]:w-5", on ? "bg-white/15 text-white hover:bg-white/25" : "bg-rose-500 text-white hover:bg-rose-400")}>
      {on ? onIcon : offIcon}
    </button>
  );
}

function DeviceSelect({ icon, label, value, devices, onChange }: { icon: React.ReactNode; label: string; value?: string; devices: MediaDeviceInfo[]; onChange: (id: string) => void }) {
  return (
    <label className="flex items-center gap-3 rounded-2xl bg-white/[0.05] px-4 py-3 ring-1 ring-white/10 transition focus-within:ring-emerald-400/60">
      <span className="text-white/50">{icon}</span>
      <span className="sr-only">{label}</span>
      <select value={value ?? devices[0]?.deviceId ?? ""} onChange={e => onChange(e.target.value)} disabled={!devices.length} className="min-w-0 flex-1 cursor-pointer appearance-none truncate bg-transparent text-sm text-white outline-none disabled:text-white/40 [&>option]:bg-zinc-900">
        {!devices.length && <option value="">No {label.toLowerCase()} found</option>}
        {devices.map((d, i) => <option key={d.deviceId || i} value={d.deviceId}>{d.label || `${label} ${i + 1}`}</option>)}
      </select>
      <svg className="h-4 w-4 text-white/40" viewBox="0 0 20 20" fill="currentColor" aria-hidden><path d="M5.5 7.5 10 12l4.5-4.5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </label>
  );
}

function OptionToggle({ icon, label, on, onChange }: { icon: React.ReactNode; label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!on)} aria-pressed={on} className={cx("flex items-center gap-2.5 rounded-2xl px-4 py-3 text-left text-sm ring-1 transition", on ? "bg-emerald-400/10 text-emerald-200 ring-emerald-400/40" : "bg-white/[0.05] text-white/70 ring-white/10 hover:bg-white/[0.08]")}>
      {icon}<span className="flex-1">{label}</span>
      <span className={cx("relative h-5 w-9 rounded-full transition", on ? "bg-emerald-400" : "bg-white/20")}><span className={cx("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all", on ? "left-[18px]" : "left-0.5")} /></span>
    </button>
  );
}

