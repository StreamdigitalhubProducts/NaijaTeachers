import { BookOpen } from "lucide-react";

/** Subject → colour pair, so courses without an uploaded thumbnail still get a distinct, consistent cover */
const PALETTES = [
  ["from-emerald-600", "to-teal-800"],
  ["from-blue-600", "to-indigo-800"],
  ["from-amber-500", "to-orange-700"],
  ["from-rose-500", "to-pink-700"],
  ["from-violet-600", "to-purple-800"],
  ["from-cyan-600", "to-sky-800"],
];

function paletteFor(key: string) {
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PALETTES[h % PALETTES.length];
}

type Props = { src?: string | null; title: string; subject?: string; className?: string; compact?: boolean };

/** The teacher's uploaded thumbnail, or a generated cover showing the subject and title */
export default function CourseCover({ src, title, subject, className = "", compact = false }: Props) {
  if (src) return <img src={src} alt={title} className={`object-cover ${className}`} />;
  const [from, to] = paletteFor(subject || title);
  return (
    <div className={`bg-gradient-to-br ${from} ${to} text-white flex flex-col justify-between p-3 overflow-hidden ${className}`} role="img" aria-label={title}>
      <BookOpen className={compact ? "h-4 w-4 opacity-80" : "h-6 w-6 opacity-80"} />
      {!compact && (
        <div className="min-w-0">
          {subject && <p className="text-[10px] uppercase tracking-wider opacity-80 truncate">{subject}</p>}
          <p className="font-semibold text-sm leading-snug line-clamp-2">{title}</p>
        </div>
      )}
    </div>
  );
}
