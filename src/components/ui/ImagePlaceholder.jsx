// Real image (src) ho to wo dikhata hai, warna gradient + motif pattern.
// variant (0-3) se gallery ke placeholders alag dikhte hain.
const ANGLES = [145, 205, 115, 255];

export default function ImagePlaceholder({
  src,
  alt = "",
  tone = ["#E8DCC8", "#C9AE82"],
  variant = 0,
  className = "",
}) {
  if (src) {
    return <img src={src} alt={alt} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  }

  const v = variant % 4;
  const patternId = `kf-motif-${v}`;

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative h-full w-full overflow-hidden ${className}`}
      style={{ background: `linear-gradient(${ANGLES[v]}deg, ${tone[0]}, ${tone[1]})` }}
    >
      <svg className="absolute inset-0 h-full w-full opacity-25" aria-hidden="true">
        <defs>
          <pattern id={patternId} width="36" height="36" patternUnits="userSpaceOnUse" patternTransform={`rotate(${v * 15})`}>
            <path d="M18 3 L33 18 L18 33 L3 18 Z" fill="none" stroke="#FAF6EF" strokeWidth="1" />
            <circle cx="18" cy="18" r="2" fill="#FAF6EF" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}