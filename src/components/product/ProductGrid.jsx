import ProductCard from "./ProductCard";

export default function ProductGrid({ products, loading = false, columns = "lg:grid-cols-3 xl:grid-cols-4" }) {
  const grid = `grid grid-cols-2 gap-4 sm:gap-6 ${columns}`;

  if (loading) {
    return (
      <div className={grid} aria-busy="true">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i}>
            <div className="aspect-[3/4] animate-pulse rounded-xl bg-beige" />
            <div className="mt-3 h-3 w-1/3 animate-pulse rounded bg-beige" />
            <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-beige" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={grid}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}