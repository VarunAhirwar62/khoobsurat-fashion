import { Link } from "react-router-dom";

// Text-based logo: "Khoob" + italic gold "surat" + ornamental FASHION line.
// Asli logo aane par sirf is file ko badalna hai.
function Diamond({ className = "" }) {
  return (
    <svg viewBox="0 0 10 10" className={`h-2 w-2 ${className}`} aria-hidden="true">
      <path d="M5 0 L10 5 L5 10 L0 5 Z" fill="currentColor" />
    </svg>
  );
}

export default function Logo({ light = false, className = "" }) {
  const main = light ? "text-cream" : "text-brown";
  const sub = light ? "text-beige" : "text-brown-light";

  return (
    <Link
      to="/"
      aria-label="Khoobsurat Fashion - Home"
      className={`inline-flex flex-col items-center leading-none ${className}`}
    >
      <span className={`font-heading text-2xl font-semibold tracking-wide sm:text-3xl ${main}`}>
        Khoob<span className="italic text-gold">surat</span>
      </span>
      <span className="mt-1.5 flex items-center gap-2 text-gold">
        <span className="h-px w-5 bg-gold sm:w-8" />
        <Diamond />
        <span className={`text-[9px] font-medium uppercase tracking-[0.4em] sm:text-[10px] ${sub}`}>
          Fashion
        </span>
        <Diamond />
        <span className="h-px w-5 bg-gold sm:w-8" />
      </span>
    </Link>
  );
}