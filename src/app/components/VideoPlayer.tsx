/** Plays uploaded files with <video>, and YouTube/Vimeo links through their embed players */
function embedUrl(url: string) {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

export default function VideoPlayer({ url, title, autoPlay, onEnded }: { url: string; title: string; autoPlay?: boolean; onEnded?: () => void }) {
  const embed = embedUrl(url);
  if (embed) {
    return (
      <iframe
        className="w-full h-full"
        src={autoPlay ? `${embed}?autoplay=1` : embed}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }
  return <video key={url} className="w-full h-full bg-black" src={url} title={title} controls autoPlay={autoPlay} onEnded={onEnded} controlsList="nodownload" />;
}
