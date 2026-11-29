import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Search, User, Heart, ShoppingBag, Phone, MessageCircle } from "lucide-react";
import Logo from "../ui/Logo";
import { BRAND, CATEGORIES } from "../../config/brand";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";

const getNavItems = () => [
  { name: "Home", to: "/" },
  ...CATEGORIES.map((c) => ({ name: c.name, to: `/category/${c.slug}` })),
  { name: "Book Appointment", to: "/book-appointment" },
];

function SearchForm({ query, setQuery, onSubmit, className = "" }) {
  return (
    <form onSubmit={onSubmit} className={`relative ${className}`} role="search">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search sarees, kurtis, suits..."
        aria-label="Search products"
        className="w-full rounded-full border border-beige-dark bg-white py-2.5 pl-4 pr-11 text-sm outline-none transition focus:border-gold"
      />
      <button type="submit" aria-label="Search" className="absolute right-3 top-1/2 -translate-y-1/2 text-brown-light hover:text-gold">
        <Search size={18} />
      </button>
    </form>
  );
}

function IconLink({ to, label, children, className = "", badge = 0 }) {
  return (
    <Link to={to} aria-label={label} title={label} className={`relative p-2 text-brown transition hover:text-gold ${className}`}>
      {children}
      {badge > 0 && (
        <span className="absolute right-0 top-0 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-white">
          {badge > 9 ? "9+" : badge}
        </span>
      )}
    </Link>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { count: cartCount } = useCart();
  const { ids: wishlistIds } = useWishlist();
  const NAV_ITEMS = getNavItems();

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
    setSearchOpen(false);
  };

  const linkClass = ({ isActive }) =>
    `relative py-3 text-sm font-medium tracking-wide transition hover:text-gold ${
      isActive ? "text-gold after:absolute after:inset-x-0 after:bottom-1 after:h-px after:bg-gold" : "text-brown"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-beige bg-cream/95 backdrop-blur">
      <div className="container-page">
        <div className="grid h-16 grid-cols-[1fr_auto_1fr] items-center sm:h-20">
          <div className="flex items-center">
            <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" className="-ml-2 p-2 lg:hidden">
              <Menu size={24} />
            </button>
            <SearchForm query={query} setQuery={setQuery} onSubmit={handleSearch} className="hidden w-64 lg:block xl:w-72" />
          </div>

          <Logo />

          <div className="flex items-center justify-end">
            <button type="button" onClick={() => setSearchOpen((s) => !s)} aria-label="Toggle search" className="p-2 text-brown hover:text-gold lg:hidden">
              <Search size={21} />
            </button>
            <IconLink to="/account" label="My account"><User size={21} /></IconLink>
            <IconLink to="/wishlist" label="Wishlist" badge={wishlistIds.length} className="hidden sm:block">
              <Heart size={21} />
            </IconLink>
            <IconLink to="/cart" label="Cart" badge={cartCount}><ShoppingBag size={21} /></IconLink>
          </div>
        </div>

        {searchOpen && (
          <div className="pb-3 lg:hidden">
            <SearchForm query={query} setQuery={setQuery} onSubmit={handleSearch} />
          </div>
        )}

        <nav className="hidden items-center justify-center gap-7 border-t border-beige lg:flex" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === "/"} className={linkClass}>
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className={`fixed inset-0 z-50 lg:hidden ${menuOpen ? "" : "pointer-events-none"}`}>
        <div
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 bg-brown/50 transition-opacity duration-300 ${menuOpen ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          className={`absolute left-0 top-0 flex h-full w-80 max-w-[85%] flex-col bg-cream p-6 shadow-xl transition-transform duration-300 ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="mb-6 flex items-center justify-between">
            <Logo />
            <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="p-2">
              <X size={22} />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto" aria-label="Mobile">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) => `block border-b border-beige py-3 text-base ${isActive ? "text-gold" : "text-brown"}`}
              >
                {item.name}
              </NavLink>
            ))}
            <NavLink to="/wishlist" className="block border-b border-beige py-3 text-base">
              Wishlist{wishlistIds.length > 0 && ` (${wishlistIds.length})`}
            </NavLink>
            <NavLink to="/store" className="block border-b border-beige py-3 text-base">Store Location</NavLink>
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <a href={BRAND.telLink} className="btn-outline px-3"><Phone size={16} /> Call</a>
            <a href={BRAND.whatsappLink} target="_blank" rel="noopener noreferrer" className="btn-primary px-3">
              <MessageCircle size={16} /> WhatsApp
            </a>
          </div>
        </aside>
      </div>
    </header>
  );
}