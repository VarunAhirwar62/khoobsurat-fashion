import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useProducts } from "../../hooks/useProducts";
import { CATEGORIES } from "../../config/brand";
import { sortProducts } from "../../utils/pricing";
import Breadcrumbs from "../ui/Breadcrumbs";
import ProductGrid from "./ProductGrid";
import FilterSidebar from "./FilterSidebar";
import SortSelect from "./SortSelect";
import Seo from "../Seo";

export default function CatalogView({ categorySlug }) {
  const { products, loading, error } = useProducts();
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = params.get("search") ?? "";
  const sort = params.get("sort") ?? "newest";
  const category = categorySlug ? CATEGORIES.find((c) => c.slug === categorySlug) : null;
  const hasPrices = products.some((p) => p.price != null);
  const queryString = params.toString() ? `?${params.toString()}` : "";

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const visible = useMemo(() => {
    let list = products;
    if (categorySlug === "new-arrivals") list = list.filter((p) => p.isNew);
    else if (categorySlug) list = list.filter((p) => p.category === categorySlug);

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((p) => {
        const catName = CATEGORIES.find((c) => c.slug === p.category)?.name ?? "";
        return p.name.toLowerCase().includes(q) || catName.toLowerCase().includes(q);
      });
    }
    return sortProducts(list, sort);
  }, [products, categorySlug, search, sort]);

  if (categorySlug && !category) {
    return (
      <section className="container-page py-24 text-center">
        <h1 className="text-3xl font-semibold">Category not found</h1>
        <Link to="/products" className="btn-primary mt-6">View all products</Link>
      </section>
    );
  }

  const title = category ? category.name : "All Products";
  const crumbs = [{ label: "Home", to: "/" }, ...(category ? [{ label: "Shop", to: "/products" }, { label: category.name }] : [{ label: "Shop" }])];

  return (
    <section className="container-page py-8 sm:py-12">
            <Seo
        title={search ? `Search: ${search}` : title}
        description={category ? `Shop ${category.name} at Khoobsurat Fashion, Misrod, Bhopal. ${category.blurb}.` : "Browse sarees, kurtis, women's suits, ethnic wear, party wear and traditional wear at Khoobsurat Fashion."}
        noindex={Boolean(search)}
      />
      <Breadcrumbs items={crumbs} />
      <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
      {category && <p className="mt-1 text-sm text-brown-light">{category.blurb}</p>}

      {/* Toolbar */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:w-80">
          <input
            type="search"
            value={search}
            onChange={(e) => setParam("search", e.target.value)}
            placeholder="Search in this list..."
            aria-label="Search products"
            className="w-full rounded-full border border-beige-dark bg-white py-2.5 pl-4 pr-10 text-sm outline-none focus:border-gold"
          />
          <Search size={17} className="absolute right-4 top-1/2 -translate-y-1/2 text-brown-light" />
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <button type="button" onClick={() => setFiltersOpen(true)} className="btn-outline px-4 py-2.5 lg:hidden">
            <SlidersHorizontal size={16} /> Filters
          </button>
          <SortSelect value={sort} onChange={(v) => setParam("sort", v === "newest" ? "" : v)} hasPrices={hasPrices} />
        </div>
      </div>

      <p className="mt-4 text-sm text-brown-light" role="status">
        {loading ? "Loading..." : `${visible.length} product${visible.length === 1 ? "" : "s"}`}
        {search && ` for "${search}"`} · Demo products
      </p>
      {!loading && !hasPrices && (
        <p className="mt-1 text-xs text-brown-light">Price sorting becomes available once prices are added.</p>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">
          <FilterSidebar activeSlug={categorySlug} queryString={queryString} />
        </aside>

        <div>
          {error ? (
            <p className="rounded-lg bg-white p-6 text-sm text-red-700">{error}</p>
          ) : !loading && visible.length === 0 ? (
            <div className="rounded-xl bg-white p-10 text-center">
              <p className="text-brown-light">No products found.</p>
              {search && (
                <button type="button" onClick={() => setParam("search", "")} className="btn-outline mt-5">
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <ProductGrid products={visible} loading={loading} />
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden ${filtersOpen ? "" : "pointer-events-none"}`}>
        <div
          onClick={() => setFiltersOpen(false)}
          className={`absolute inset-0 bg-brown/50 transition-opacity duration-300 ${filtersOpen ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          className={`absolute right-0 top-0 h-full w-80 max-w-[85%] overflow-y-auto bg-cream p-6 shadow-xl transition-transform duration-300 ${
            filtersOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="mb-4 flex items-center justify-between">
            <span className="font-heading text-xl">Filters</span>
            <button type="button" onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="p-2">
              <X size={20} />
            </button>
          </div>
          <FilterSidebar activeSlug={categorySlug} queryString={queryString} onNavigate={() => setFiltersOpen(false)} />
        </aside>
      </div>
    </section>
  );
}