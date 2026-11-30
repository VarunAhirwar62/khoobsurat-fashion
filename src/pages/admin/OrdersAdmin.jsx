import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { listOrders } from "../../services/adminService";
import { formatPrice } from "../../utils/pricing";
import OrderStatusBadge from "../../components/account/OrderStatusBadge";
import OrderDetailModal from "../../components/admin/OrderDetailModal";
import AdminPagination from "../../components/admin/AdminPagination";

const PAGE_SIZE = 20;
const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });
const selectClass = "rounded-full border border-beige-dark bg-white px-4 py-2.5 text-sm capitalize outline-none focus:border-gold";

export default function OrdersAdmin() {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [status, setStatus] = useState("");
  const [payment, setPayment] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ orders: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    listOrders({ search: debounced, status, payment, page, pageSize: PAGE_SIZE })
      .then((r) => active && (setData(r), setError(""), setLoading(false)))
      .catch((err) => active && (setError(err.message), setLoading(false)));
    return () => {
      active = false;
    };
  }, [debounced, status, payment, page]);

  const handleUpdated = (updated) => {
    setData((d) => ({ ...d, orders: d.orders.map((o) => (o.id === updated.id ? updated : o)) }));
    setSelected(updated);
  };

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-semibold">Orders</h1>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative sm:w-80">
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Order no., name, phone or email"
            aria-label="Search orders" className="w-full rounded-full border border-beige-dark bg-white py-2.5 pl-4 pr-10 text-sm outline-none focus:border-gold" />
          <Search size={17} className="absolute right-4 top-1/2 -translate-y-1/2 text-brown-light" />
        </div>
        <select value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))} aria-label="Filter by status" className={selectClass}>
          <option value="">All statuses</option>
          {["pending", "confirmed", "shipped", "delivered", "cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={payment} onChange={(e) => (setPayment(e.target.value), setPage(1))} aria-label="Filter by payment" className={selectClass}>
          <option value="">All payments</option>
          {["pending", "paid", "failed", "refunded"].map((s) => <option key={s} value={s}>Payment: {s}</option>)}
        </select>
      </div>

      {error && <p role="alert" className="rounded-xl bg-white p-4 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-xl bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-beige text-xs uppercase text-brown-light">
            <tr><th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">Total</th><th className="p-3">Payment</th><th className="p-3">Status</th><th className="p-3" /></tr>
          </thead>
          <tbody className="divide-y divide-beige">
            {loading ? (
              <tr><td colSpan={6} className="p-8 text-center text-brown-light">Loading...</td></tr>
            ) : data.orders.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-brown-light">No orders found.</td></tr>
            ) : (
              data.orders.map((o) => (
                <tr key={o.id} className="hover:bg-cream/60">
                  <td className="p-3"><p className="font-medium">{o.orderNumber}</p><p className="text-xs text-brown-light">{dateFormat.format(new Date(o.createdAt))}</p></td>
                  <td className="p-3"><p>{o.customerName}</p><p className="text-xs text-brown-light">{o.customerPhone}</p></td>
                  <td className="p-3">{formatPrice(o.total)}</td>
                                   <td className="p-3 text-xs">
                    <p>{{ cod: "COD", upi: "UPI", online: "Online" }[o.paymentMethod] ?? o.paymentMethod}</p>
                    <p className="capitalize text-brown-light">{o.paymentStatus}</p>
                    {o.paymentMethod === "upi" && o.paymentStatus === "pending" && o.paymentRef && (
                      <p className="font-medium text-amber-700">UTR received, verify</p>
                    )}
                  </td>
                  <td className="p-3"><OrderStatusBadge status={o.status} /></td>
                  <td className="p-3 text-right"><button type="button" onClick={() => setSelected(o)} className="text-gold underline">View</button></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AdminPagination page={page} pageSize={PAGE_SIZE} total={data.total} onChange={setPage} />

      {selected && <OrderDetailModal key={selected.id} order={selected} onClose={() => setSelected(null)} onUpdated={handleUpdated} />}
    </div>
  );
}