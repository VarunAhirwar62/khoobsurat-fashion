export default function DemoBadge({ children = "DEMO", className = "" }) {
  return (
    <span
      className={`inline-block rounded-full bg-brown/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cream ${className}`}
    >
      {children}
    </span>
  );
}