import { Link } from "react-router-dom";
import { CATEGORIES } from "../../config/brand";

// Category links search/sort ko preserve karte hain (query string se).
export default function FilterSidebar({ activeSlug, queryString = "", onNavigate }) {
  const item = (to, label, active) => (
    <li key={label}>
      <Link
        to={to}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={`block rounded-md px-3 py-2 text-sm transition ${
          active ? "bg-brown text-cream" : "hover:bg-beige"
        }`}
      >
        {label}
      </Link>
    </li>
  );

  return (
    <div>
      <h2 className="mb-3 text-lg">Categories</h2>
      <ul className="space-y-1">
        {item(`/products${queryString}`, "All Products", !activeSlug)}
        {CATEGORIES.map((c) => item(`/category/${c.slug}${queryString}`, c.name, activeSlug === c.slug))}
      </ul>
    </div>
  );
}