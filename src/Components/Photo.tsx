// Photo.tsx
// Shows a real image if `src` is filled in, otherwise a gray
// placeholder box. This is why you can leave every photo blank
// in siteData.ts and the layout still looks right.

type PhotoProps = {
  src?: string; // path to the image (leave empty for a placeholder)
  alt: string; // describes the picture (also the placeholder label)
  ratio?: string; // shape of the box, e.g. "4 / 3" or "1 / 1"
  className?: string;
};

function Photo({ src, alt, ratio = "4 / 3", className = "" }: PhotoProps) {
  // real image
  if (src) {
    return (
      <img
        className={`photo ${className}`}
        src={src}
        alt={alt}
        style={{ aspectRatio: ratio }}
      />
    );
  }

  // placeholder
  return (
    <div
      className={`photo photo-placeholder ${className}`}
      role="img"
      aria-label={alt}
      style={{ aspectRatio: ratio }}
    >
      <span>{alt}</span>
    </div>
  );
}

export default Photo;
