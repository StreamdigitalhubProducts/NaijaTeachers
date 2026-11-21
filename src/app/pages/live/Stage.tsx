import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Hand, MicOff, Pin, PinOff, MonitorUp, Minimize2, Maximize2, WifiOff } from "lucide-react";
import { Avatar, RoleChip, ROLE_STYLE, SpeakingBars, cx } from "./ui";
import type { Person, Reaction } from "./useCall";

export type Layout = "auto" | "grid";

/** Attaches a track to a <video>. Re-runs when the element remounts (camera toggled off and on keeps the same track). */
function useTrack(track: MediaStreamTrack | undefined, visible: boolean) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!track) { el.srcObject = null; return; }
    const current = el.srcObject as MediaStream | null;
    if (current?.getVideoTracks()[0]?.id === track.id) return;
    el.srcObject = new MediaStream([track]);
    el.play().catch(() => undefined);
  }, [track?.id, track, visible]);
  return ref;
}

type TileProps = {
  person: Person;
  screen?: boolean;
  speaking?: boolean;
  variant?: "stage" | "grid" | "thumb" | "pip";
  pinned?: boolean;
  onPin?: () => void;
  className?: string;
};

/** One video (camera or shared screen) with name, mic, hand and speaking indicators */
export function Tile({ person, screen, speaking, variant = "grid", pinned, onPin, className }: TileProps) {
  const track = screen ? person.screenTrack : person.videoTrack;
  const showVideo = screen ? !!track : person.video && !!track;
  const ref = useTrack(track, showVideo);
  const small = variant === "thumb" || variant === "pip";
  const talking = !screen && speaking && person.audio;
  return (
    <div
      className={cx(
        "group relative overflow-hidden rounded-2xl bg-zinc-900 ring-1 transition-[box-shadow,ring-color] duration-200",
        talking ? cx("ring-2", ROLE_STYLE[person.role].ring, "shadow-[0_0_0_4px_rgba(52,211,153,0.15)]") : "ring-white/[0.08]",
        className,
      )}
    >
      {showVideo ? (
        <video
          ref={ref}
          autoPlay playsInline muted
          className={cx("h-full w-full", screen ? "object-contain bg-black" : "object-cover", !screen && person.local && "-scale-x-100")}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.05),transparent_70%)]">
          <div className="relative">
            {talking && <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/30" />}
            <Avatar name={person.name} role={person.role} size={small ? 40 : variant === "stage" ? 120 : 84} />
          </div>
        </div>
      )}

      {/* Top-left: hand */}
      <AnimatePresence>
        {person.hand && !screen && (
          <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}
            className={cx("absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-amber-400 font-semibold text-zinc-950 shadow-lg", small ? "p-1" : "px-2.5 py-1 text-xs")}>
            <Hand className={small ? "h-3.5 w-3.5" : "h-3.5 w-3.5"} />{!small && "Hand raised"}
          </motion.span>
        )}
      </AnimatePresence>

      {/* Top-right: pin */}
      {onPin && !small && (
        <button onClick={onPin} aria-label={pinned ? "Unpin" : "Pin to main view"} title={pinned ? "Unpin" : "Pin to main view"}
          className={cx("absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-black/70", pinned ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus:opacity-100")}>
          {pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
        </button>
      )}

      {/* Bottom-left: name */}
      <div className={cx("absolute bottom-2 left-2 flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-md", small ? "px-2 py-0.5" : "px-2.5 py-1")}>
        {screen ? <MonitorUp className="h-3.5 w-3.5 text-emerald-300" />
          : !person.audio ? <MicOff className="h-3.5 w-3.5 text-rose-400" />
          : <SpeakingBars active={!!talking} />}
        <span className={cx("truncate font-medium text-white", small ? "text-[11px]" : "text-xs")}>
          {screen ? `${person.local ? "You are" : `${person.name} is`} presenting` : person.local ? `${person.name} (You)` : person.name}
        </span>
        {!small && !screen && <RoleChip role={person.role} className="!px-1.5 !py-0 !text-[9px]" />}
      </div>
    </div>
  );
}

/** Plays every remote participant's microphone and screen audio */
export function RemoteAudio({ people }: { people: Person[] }) {
  return (
    <div className="hidden">
      {people.filter(p => !p.local).flatMap(p => [
        p.audioTrack && <AudioTrack key={`${p.id}-a`} track={p.audioTrack} />,
        p.screenAudioTrack && <AudioTrack key={`${p.id}-s`} track={p.screenAudioTrack} />,
      ])}
    </div>
  );
}
function AudioTrack({ track }: { track: MediaStreamTrack }) {
  const ref = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    ref.current.srcObject = new MediaStream([track]);
    ref.current.play().catch(() => undefined);
  }, [track.id, track]);
  return <audio ref={ref} autoPlay />;
}

/** Emoji reactions floating up the left of the stage */
export function Reactions({ items }: { items: Reaction[] }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <AnimatePresence>
        {items.map(r => (
          <motion.div key={r.key} className="absolute bottom-6 flex flex-col items-center" style={{ left: `${r.x}%` }}
            initial={{ y: 0, opacity: 0, scale: 0.6 }} animate={{ y: -320, opacity: [0, 1, 1, 0], scale: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 3.8, ease: "easeOut" }}>
            <span className="text-5xl drop-shadow-lg">{r.emoji}</span>
            <span className="mt-1 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur">{r.name}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

type StageProps = {
  people: Person[];
  speakerId: string | null;
  layout: Layout;
  waitingFor: string;
  reactions: Reaction[];
  network: "good" | "low" | "very-low";
  onStopShare?: () => void;
};

/**
 * Chooses the layout from what's happening:
 *  - someone presenting → the screen fills the stage, cameras in a strip
 *  - a pinned person → they fill the stage
 *  - one-to-one → the other person fills the stage, your own video floats in a corner
 *  - three or more cameras (or Grid chosen) → an even grid
 * Supervising parents don't send video, so they get no tile (the top bar shows them as watching).
 */
export default function Stage({ people, speakerId, layout, waitingFor, reactions, network, onStopShare }: StageProps) {
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [pipMin, setPipMin] = useState(false);
  const cams = people.filter(p => p.canSend);
  const presenter = people.find(p => p.screen && p.screenTrack);
  const me = cams.find(p => p.local);
  const others = cams.filter(p => !p.local);
  const pinned = cams.find(p => p.id === pinnedId);
  const pin = (id: string) => setPinnedId(cur => (cur === id ? null : id));
  const speaking = (p: Person) => p.id === speakerId;

  useEffect(() => { if (pinnedId && !pinned) setPinnedId(null); }, [pinnedId, pinned]);

  let body: React.ReactNode;
  if (presenter || pinned) {
    const strip = presenter ? cams : cams.filter(p => p.id !== pinned!.id);
    body = (
      <div className="flex h-full flex-col gap-3 lg:flex-row">
        <div className="min-h-0 flex-1">
          {presenter?.local ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-4 rounded-2xl bg-zinc-900 p-6 text-center ring-1 ring-emerald-400/30">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-400/15 ring-1 ring-emerald-400/30"><MonitorUp className="h-8 w-8 text-emerald-300" /></div>
              <div>
                <p className="text-lg font-semibold text-white">You're presenting to the class</p>
                <p className="mt-1 text-sm text-white/55">Everyone sees your shared screen. Your own view is hidden here to avoid a mirror effect.</p>
              </div>
              {onStopShare && <button onClick={onStopShare} className="h-10 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-500">Stop presenting</button>}
            </div>
          ) : presenter
            ? <Tile person={presenter} screen variant="stage" className="h-full w-full" />
            : <Tile person={pinned!} variant="stage" speaking={speaking(pinned!)} pinned onPin={() => pin(pinned!.id)} className="h-full w-full" />}
        </div>
        {strip.length > 0 && (
          <div className="flex gap-3 overflow-x-auto lg:w-56 lg:flex-col lg:overflow-y-auto lg:overflow-x-visible">
            {strip.map(p => <Tile key={p.id} person={p} variant="thumb" speaking={speaking(p)} className="aspect-video w-40 flex-shrink-0 lg:w-full" />)}
          </div>
        )}
      </div>
    );
  } else if (layout === "auto" && others.length === 1 && me) {
    const other = others[0];
    body = (
      <div className="relative h-full">
        <Tile person={other} variant="stage" speaking={speaking(other)} onPin={() => pin(other.id)} className="h-full w-full" />
        <motion.div layout className={cx("absolute bottom-3 right-3 overflow-hidden rounded-xl shadow-2xl shadow-black/50", pipMin ? "w-auto" : "w-36 sm:w-56")}>
          {pipMin ? (
            <button onClick={() => setPipMin(false)} className="flex items-center gap-2 rounded-xl bg-zinc-800/95 px-3 py-2 text-xs text-white ring-1 ring-white/10 backdrop-blur hover:bg-zinc-700"><Maximize2 className="h-3.5 w-3.5" />Show my video</button>
          ) : (
            <div className="group/pip relative">
              <Tile person={me} variant="pip" speaking={speaking(me)} className="aspect-video w-full" />
              <button onClick={() => setPipMin(true)} aria-label="Hide my video" className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition group-hover/pip:opacity-100"><Minimize2 className="h-3.5 w-3.5" /></button>
            </div>
          )}
        </motion.div>
      </div>
    );
  } else if (others.length === 0) {
    body = (
      <div className="relative h-full">
        {me ? <Tile person={me} variant="stage" className="h-full w-full" /> : <div className="h-full rounded-2xl bg-zinc-900 ring-1 ring-white/[0.08]" />}
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <div className="rounded-2xl bg-zinc-950/75 px-6 py-5 text-center shadow-2xl ring-1 ring-white/10 backdrop-blur-md">
            <div className="mx-auto mb-3 flex w-fit gap-1.5">{[0, 1, 2].map(i => <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-emerald-400" style={{ animationDelay: `${i * 0.15}s` }} />)}</div>
            <p className="font-semibold text-white">Waiting for {waitingFor} to join</p>
            <p className="mt-1 text-sm text-white/55">They'll appear here as soon as they arrive.</p>
          </div>
        </div>
      </div>
    );
  } else {
    // Even grid with the last row centred
    const n = cams.length;
    const cols = n <= 1 ? 1 : n <= 4 ? 2 : 3;
    const rows = Math.ceil(n / cols);
    const size = { width: `calc((100% - ${(cols - 1) * 12}px) / ${cols})`, height: `calc((100% - ${(rows - 1) * 12}px) / ${rows})` };
    body = (
      <div className="flex h-full flex-wrap content-center justify-center gap-3">
        {cams.map(p => <div key={p.id} style={size}><Tile person={p} speaking={speaking(p)} onPin={() => pin(p.id)} className="h-full w-full" /></div>)}
      </div>
    );
  }

  return (
    <div className="relative h-full">
      {body}
      {network === "very-low" && (
        <div className="absolute left-1/2 top-3 flex -translate-x-1/2 items-center gap-2 rounded-full bg-rose-950/85 px-4 py-1.5 text-xs text-rose-100 ring-1 ring-rose-400/30 backdrop-blur">
          <WifiOff className="h-3.5 w-3.5" />Your connection is weak. Turning your camera off can help.
        </div>
      )}
      <Reactions items={reactions} />
    </div>
  );
}

