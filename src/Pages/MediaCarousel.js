export default function MediaCarousel({ media }) {
  if (!media || media.length === 0) return null;

  return (
    <div className="flex gap-2 overflow-x-auto mt-2">
      {media.map((m, i) =>
        m.type === "image" ? (
          <img key={i} src={m.url} className="w-40 rounded-lg" />
        ) : (
          <video key={i} src={m.url} controls className="w-40 rounded-lg" />
        )
      )}
    </div>
  );
}
