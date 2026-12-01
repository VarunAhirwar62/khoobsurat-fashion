import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, ShoppingBag, Package, Tags, CalendarCheck, Star, Settings, Menu, X, Store, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getPendingReviewCount } from "../../services/reviewService";
import { BRAND } from "../../config/brand";

const LINKS = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/bookings", label: "Appointments", icon: CalendarCheck },
  { to: "/admin/reviews", label: "Reviews", icon: Star, badgeKey: "reviews" },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

function SidebarContent({ user, onLogout, badges }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-6">
        <p className="font-heading text-xl text-cream">Khoob<span className="italic text-gold">surat</span></p>
        <p className="text-[10px] uppercase tracking-[0.3em] text-beige">Admin</p>
      </div>
      <nav className="flex-1 space-y-1 px-3" aria-label="Admin">
        {LINKS.map(({ to, label, icon: Icon, end, badgeKey }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${isActive ? "bg-cream/15 text-cream" : "text-beige hover:bg-cream/10"}`}>
            <Icon size={18} /> {label}
            {badgeKey && badges[badgeKey] > 0 && (
              <span className="ml-auto rounded-full bg-gold px-2 py-0.5 text-[10px] font-semibold text-white">{badges[badgeKey]}</span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-cream/10 p-3 text-sm">
        <p className="truncate px-3 pb-2 text-xs text-beige">{user?.email}</p>
        <Link to="/" className="flex items-center gap-3 rounded-lg px-3 py-2 text-beige hover:bg-cream/10"><Store size={18} /> View store</Link>
        <button type="button" onClick={onLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-beige hover:bg-cream/10"><LogOut size={18} /> Log out</button>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [pendingReviews, setPendingReviews] = useState(0);

  useEffect(() => setOpen(false), [pathname]);

  // Har page badalne par naye pending reviews ka count
  useEffect(() => {
    let active = true;
    getPendingReviewCount().then((n) => active && setPendingReviews(n)).catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  const badges = { reviews: pendingReviews };

  const logout = async () => {
    await signOut();
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-cream lg:flex">
      <aside className="hidden w-64 shrink-0 bg-brown lg:block">
        <div className="sticky top-0 h-screen"><SidebarContent user={user} onLogout={logout} badges={badges} /></div>
      </aside>

      <div className="flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-beige bg-cream/95 px-4 py-3 backdrop-blur lg:hidden">
          <button type="button" onClick={() => setOpen(true)} aria-label="Open admin menu" className="p-1"><Menu size={22} /></button>
          <span className="font-heading text-lg">{BRAND.name} Admin</span>
          <span className="w-6" />
        </header>

        <main className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>

      <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`}>
        <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-brown/50 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} />
        <aside className={`absolute left-0 top-0 h-full w-64 bg-brown transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"}`}>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close admin menu" className="absolute right-3 top-4 p-1 text-cream"><X size={20} /></button>
          <SidebarContent user={user} onLogout={logout} badges={badges} />
        </aside>
      </div>
    </div>
  );
}