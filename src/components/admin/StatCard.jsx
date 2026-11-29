export default function StatCard({ icon: Icon, label, value, hint, loading = false }) {
  return (
    <div className="rounded-xl bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-brown-light">{label}</p>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-beige text-brown">
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-3 font-heading text-3xl">{loading ? "..." : value}</p>
      {hint && <p className="mt-1 text-xs text-brown-light">{loading ? "" : hint}</p>}
    </div>
  );
}