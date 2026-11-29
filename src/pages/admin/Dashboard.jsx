import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, IndianRupee, Package, Users, CalendarCheck } from "lucide-react";
import { getDashboardStats, listOrders } from "../../services/adminService";
import { formatPrice } from "../../utils/pricing";
import StatCard from "../../components/admin/StatCard";
import RevenueChart from "../../components/admin/RevenueChart";
import OrderStatusBadge from "../../components/account/OrderStatusBadge";

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });

export default function Dashboard() {
  const [state, setState] = useState({ stats: null, recent: [], loading: true, error: "" });

  useEffect(() => {
    let active = true;
    Promise.all([getDashboardStats(), listOrders({ page: 1, pageSize: 5 })])
      .then(([stats, recent]) => active && setState({ stats, recent: recent.orders, loading: false, error: "" }))
      .catch((err) => active && setState({ stats: null, recent: [], loading: false, error: err.message }));
    return () => {
      active = false;
    };
  }, []);

  const { stats, recent, loading, error } = state;
  if (error) return <p role="alert" className="rounded-xl bg-white p-6 text-red-700">{error}</p>;

  const maxStatus = stats ? Math.max(1, ...STATUSES.map((s) => stats.ordersByStatus[s] ?? 0)) : 1;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Dashboard</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={ShoppingBag} label="Total orders" loading={loading} value={stats?.totalOrders}
          hint={`${stats?.pendingOrders ?? 0} pending`} />
        <StatCard icon={IndianRupee} label="Revenue" loading={loading} value={stats ? formatPrice(stats.totalRevenue) : ""}
          hint={stats ? `${formatPrice(stats.collectedRevenue)} collected (paid)` : ""} />
        <StatCard icon={Package} label="Products" loading={loading} value={stats?.totalProducts}
          hint={`${stats?.activeProducts ?? 0} visible in store`} />
        <StatCard icon={Users} label="Registered customers" loading={loading} value={stats?.totalCustomers}
          hint="Guest orders are not counted" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-xl bg-white p-5 lg:col-span-2">
          <h2 className="mb-1 text-lg">Revenue, last 30 days</h2>
          <p className="mb-4 text-xs text-brown-light">Cancelled orders are not counted.</p>
          {stats ? <RevenueChart data={stats.daily} /> : <div className="h-48 animate-pulse rounded bg-beige" />}
        </section>

        <section className="rounded-xl bg-white p-5">
          <h2 className="mb-4 text-lg">Orders by status</h2>
          <ul className="space-y-3 text-sm">
            {STATUSES.map((s) => {
              const n = stats?.ordersByStatus[s] ?? 0;
              return (
                <li key={s}>
                  <div className="mb-1 flex justify-between"><span className="capitalize">{s}</span><span>{n}</span></div>
                  <div className="h-2 rounded bg-beige"><div className="h-2 rounded bg-gold" style={{ width: `${(n / maxStatus) * 100}%` }} /></div>
                </li>
              );
            })}
          </ul>
          <Link to="/admin/bookings" className="mt-5 flex items-center justify-between rounded-lg bg-cream p-3 text-sm hover:bg-beige">
            <span className="flex items-center gap-2"><CalendarCheck size={16} /> New appointment requests</span>
            <strong>{stats?.newBookings ?? 0}</strong>
          </Link>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-xl bg-white p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg">Recent orders</h2>
            <Link to="/admin/orders" className="text-sm text-gold underline">View all</Link>
          </div>
          {!loading && recent.length === 0 ? (
            <p className="py-6 text-center text-sm text-brown-light">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-brown-light">
                  <tr><th className="py-2 pr-3">Order</th><th className="pr-3">Customer</th><th className="pr-3">Total</th><th>Status</th></tr>
                </thead>
                <tbody className="divide-y divide-beige">
                  {recent.map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5 pr-3"><p className="font-medium">{o.orderNumber}</p><p className="text-xs text-brown-light">{dateFormat.format(new Date(o.createdAt))}</p></td>
                      <td className="pr-3">{o.customerName}</td>
                      <td className="pr-3">{formatPrice(o.total)}</td>
                      <td><OrderStatusBadge status={o.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-xl bg-white p-5">
          <h2 className="mb-3 text-lg">Low stock</h2>
          {stats && stats.lowStock.length === 0 ? (
            <p className="text-sm text-brown-light">Nothing is running low. (Only products with stock tracking are listed.)</p>
          ) : (
            <ul className="divide-y divide-beige text-sm">
              {(stats?.lowStock ?? []).map((l, i) => (
                <li key={i} className="flex justify-between gap-3 py-2">
                  <span>{l.name}{l.size ? ` (${l.size})` : ""}</span>
                  <span className={l.quantity === 0 ? "font-semibold text-red-700" : "font-semibold text-amber-700"}>{l.quantity === 0 ? "Out" : `${l.quantity} left`}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}