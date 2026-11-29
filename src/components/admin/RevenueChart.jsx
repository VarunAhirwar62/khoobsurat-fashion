import { formatPrice } from "../../utils/pricing";

const fmtDay = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export default function RevenueChart({ data }) {
  const max = Math.max(0, ...data.map((d) => d.revenue));
  if (!data.length || max === 0) {
    return <p className="py-12 text-center text-sm text-brown-light">No revenue in the last 30 days yet.</p>;
  }
  return (
    <div>
      <div className="flex h-48 items-end gap-1" role="img" aria-label="Daily revenue for the last 30 days">
        {data.map((d) => (
          <div
            key={d.day}
            title={`${fmtDay(d.day)}: ${formatPrice(d.revenue)} (${d.orders} order${d.orders === 1 ? "" : "s"})`}
            className="flex-1 rounded-t bg-gold/80 transition hover:bg-gold"
            style={{ height: `${d.revenue > 0 ? Math.max((d.revenue / max) * 100, 3) : 0}%` }}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-brown-light">
        <span>{fmtDay(data[0].day)}</span>
        <span>{fmtDay(data[data.length - 1].day)}</span>
      </div>
    </div>
  );
}