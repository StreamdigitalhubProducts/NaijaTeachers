import { forwardRef, type ReactNode } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import type { CallRole } from "./useCall";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/** Role colours used consistently on chips, avatars and tiles */
export const ROLE_STYLE: Record<CallRole, { label: string; chip: string; ring: string; avatar: string }> = {
  teacher: { label: "Teacher", chip: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30", ring: "ring-emerald-400", avatar: "from-emerald-500 to-teal-700" },
  student: { label: "Student", chip: "bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30", ring: "ring-sky-400", avatar: "from-sky-500 to-indigo-700" },
  parent: { label: "Parent", chip: "bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/30", ring: "ring-violet-400", avatar: "from-violet-500 to-fuchsia-700" },
  guest: { label: "Guest", chip: "bg-white/10 text-white/70 ring-1 ring-white/15", ring: "ring-white/40", avatar: "from-zinc-500 to-zinc-700" },
};

export const initialsOf = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]!.toUpperCase()).join("") || "?";

export function RoleChip({ role, className }: { role: CallRole; className?: string }) {
  return <span className={cx("inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide", ROLE_STYLE[role].chip, className)}>{ROLE_STYLE[role].label}</span>;
}

export function Avatar({ name, role, size = 64, className }: { name: string; role: CallRole; size?: number; className?: string }) {
  return (
    <div
      className={cx("rounded-full bg-gradient-to-br flex items-center justify-center font-semibold text-white shadow-lg select-none", ROLE_STYLE[role].avatar, className)}
      style={{ width: size, height: size, fontSize: Math.max(12, size * 0.36) }}
    >
      {initialsOf(name)}
    </div>
  );
}

export function Tip({ label, shortcut, children, side = "top" }: { label: string; shortcut?: string; children: ReactNode; side?: "top" | "bottom" | "left" | "right" }) {
  return (
    <Tooltip.Root delayDuration={250}>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content side={side} sideOffset={8} className="z-[80] rounded-lg bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-white shadow-xl ring-1 ring-white/10 animate-in fade-in-0 zoom-in-95">
          {label}
          {shortcut && <kbd className="ml-2 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white/70">{shortcut}</kbd>}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

type CallButtonProps = {
  icon: ReactNode;
  label: string;
  shortcut?: string;
  /** off = a device that is turned off (shown red); active = a feature that is on (shown highlighted) */
  tone?: "default" | "off" | "active" | "danger";
  badge?: number | boolean;
  onClick?: () => void;
  disabled?: boolean;
  showLabel?: boolean;
  className?: string;
};

/** Round control-bar button with tooltip, optional caption and badge */
export const CallButton = forwardRef<HTMLButtonElement, CallButtonProps>(function CallButton(
  { icon, label, shortcut, tone = "default", badge, onClick, disabled, showLabel = true, className, ...rest }, ref,
) {
  const tones = {
    default: "bg-white/[0.08] text-white hover:bg-white/[0.14]",
    off: "bg-rose-500/90 text-white hover:bg-rose-500",
    active: "bg-emerald-400 text-zinc-950 hover:bg-emerald-300",
    danger: "bg-rose-600 text-white hover:bg-rose-500",
  } as const;
  return (
    <Tip label={label} shortcut={shortcut}>
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        aria-pressed={tone === "active" || tone === "off" ? true : undefined}
        className={cx("group relative flex flex-col items-center gap-1.5 outline-none disabled:opacity-40 disabled:cursor-not-allowed", className)}
        {...rest}
      >
        <span className={cx("relative flex h-10 w-10 min-[400px]:h-11 min-[400px]:w-11 sm:h-12 sm:w-12 items-center justify-center rounded-2xl transition-all duration-150 group-active:scale-95 group-focus-visible:ring-2 group-focus-visible:ring-emerald-400 [&_svg]:h-5 [&_svg]:w-5", tones[tone])}>
          {icon}
          {!!badge && (
            <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-emerald-400 px-1 text-[10px] font-bold text-zinc-950 ring-2 ring-zinc-950">
              {typeof badge === "number" ? (badge > 9 ? "9+" : badge) : ""}
            </span>
          )}
        </span>
        {showLabel && <span className="hidden text-[11px] font-medium text-white/60 group-hover:text-white/90 md:block">{label}</span>}
      </button>
    </Tip>
  );
});

/** Signal-strength bars for network quality */
export function SignalBars({ quality, className }: { quality: "good" | "low" | "very-low"; className?: string }) {
  const lit = quality === "good" ? 3 : quality === "low" ? 2 : 1;
  const color = quality === "good" ? "bg-emerald-400" : quality === "low" ? "bg-amber-400" : "bg-rose-500";
  return (
    <span className={cx("inline-flex items-end gap-[2px]", className)} aria-label={`Connection ${quality === "good" ? "good" : quality === "low" ? "fair" : "poor"}`}>
      {[0, 1, 2].map(i => <span key={i} className={cx("w-[3px] rounded-sm", i < lit ? color : "bg-white/20")} style={{ height: 5 + i * 3 }} />)}
    </span>
  );
}

/** Small animated bars showing someone is speaking */
export function SpeakingBars({ active }: { active: boolean }) {
  return (
    <span className="inline-flex h-3 items-end gap-[2px]" aria-hidden>
      {[0, 1, 2].map(i => (
        <span key={i} className={cx("w-[3px] rounded-full bg-emerald-400 transition-all", active ? "animate-[speak_0.9s_ease-in-out_infinite]" : "h-1 opacity-60")} style={{ animationDelay: `${i * 0.15}s`, height: active ? undefined : 4 }} />
      ))}
    </span>
  );
}
