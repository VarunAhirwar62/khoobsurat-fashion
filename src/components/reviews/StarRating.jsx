import { Star } from "lucide-react";

// Sirf dikhane ke liye (average jaise 4.3 bhi aadha-adhura bhar dikhata hai)
export function StarRating({ value = 0, size = 16, className = "" }) {
  const pct = (Math.max(0, Math.min(5, value)) / 5) * 100;
  const row = (cls) => (
    <span className="flex whitespace-nowrap">
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} className={`shrink-0 ${cls}`} />)}
    </span>
  );
  return (
    <span className={`relative inline-flex ${className}`} role="img" aria-label={`${value} out of 5 stars`}>
      {row("fill-beige-dark text-beige-dark")}
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${pct}%` }}>
        {row("fill-gold text-gold")}
      </span>
    </span>
  );
}

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

// Review likhte waqt star chunne ke liye
export function RatingInput({ value, onChange, error }) {
  return (
    <div>
      <div className="flex items-center gap-1" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" role="radio" aria-checked={value === i} aria-label={`${i} star${i > 1 ? "s" : ""}`}
            onClick={() => onChange(i)} className="p-1">
            <Star size={30} className={i <= value ? "fill-gold text-gold" : "fill-beige text-beige-dark"} />
          </button>
        ))}
        {value > 0 && <span className="ml-2 text-sm text-brown-light">{LABELS[value]}</span>}
      </div>
      {error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}