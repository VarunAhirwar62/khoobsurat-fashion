export default function SortSelect({ value, onChange, hasPrices }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="hidden text-brown-light sm:inline">Sort by</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-full border border-beige-dark bg-white px-4 py-2.5 text-sm outline-none focus:border-gold"
      >
        <option value="newest">Newest</option>
        <option value="price-asc" disabled={!hasPrices}>Price: Low to High</option>
        <option value="price-desc" disabled={!hasPrices}>Price: High to Low</option>
        <option value="name-asc">Name: A to Z</option>
      </select>
    </label>
  );
}