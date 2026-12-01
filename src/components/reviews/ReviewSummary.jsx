import { StarRating } from "./StarRating";

export default function ReviewSummary({ stats }) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <div className="text-center sm:w-40">
        <p className="font-heading text-5xl">{stats.average.toFixed(1)}</p>
        <StarRating value={stats.average} size={18} className="mt-1" />
        <p className="mt-1 text-xs text-brown-light">{stats.count} review{stats.count === 1 ? "" : "s"}</p>
      </div>
      <ul className="flex-1 space-y-1.5 text-xs">
        {[5, 4, 3, 2, 1].map((n) => {
          const c = stats.distribution[n] ?? 0;
          return (
            <li key={n} className="flex items-center gap-2">
              <span className="w-8 text-brown-light">{n} star</span>
              <span className="h-2 flex-1 rounded bg-beige"><span className="block h-2 rounded bg-gold" style={{ width: `${(c / stats.count) * 100}%` }} /></span>
              <span className="w-6 text-right text-brown-light">{c}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}