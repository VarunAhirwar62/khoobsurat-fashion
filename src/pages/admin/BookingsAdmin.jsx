import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { listBookings, updateBookingStatus } from "../../services/adminService";
import { CATEGORIES } from "../../config/brand";
import { formatBookingDate } from "../../utils/booking";
import AdminPagination from "../../components/admin/AdminPagination";

const PAGE_SIZE = 20;
const STATUSES = ["new", "confirmed", "completed", "cancelled"];
const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

export default function BookingsAdmin() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ bookings: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    listBookings({ status, page, pageSize: PAGE_SIZE })
      .then((r) => active && (setData(r), setError(""), setLoading(false)))
      .catch((err) => active && (setError(err.message), setLoading(false)));
    return () => {
      active = false;
    };
  }, [status, page]);

  const change = async (id, next) => {
    try {
      await updateBookingStatus(id, next);
      setData((d) => ({ ...d, bookings: d.bookings.map((b) => (b.id === id ? { ...b, status: next } : b)) }));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-semibold">Appointments</h1>

      <select value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))} aria-label="Filter by status"
        className="rounded-full border border-beige-dark bg-white px-4 py-2.5 text-sm capitalize outline-none focus:border-gold">
        <option value="">All statuses</option>
        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>

      {error && <p role="alert" className="rounded-xl bg-white p-4 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-xl bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-beige text-xs uppercase text-brown-light">
            <tr><th className="p-3">Reference</th><th className="p-3">Customer</th><th className="p-3">Visit date</th><th className="p-3">Looking for</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-beige">
            {loading ? (
              <tr><td colSpan={5} className="p-8 text-center text-brown-light">Loading...</td></tr>
            ) : data.bookings.length === 0 ? (
              <tr><td colSpan={5} className="p-8 text-center text-brown-light">No appointment requests found.</td></tr>
            ) : (
              data.bookings.map((b) => (
                <tr key={b.id} className="align-top">
                  <td className="p-3"><p className="font-medium">{b.booking_ref}</p><p className="text-xs text-brown-light">{dateFormat.format(new Date(b.created_at))}</p></td>
                  <td className="p-3">
                    <p>{b.customer_name}</p>
                    <a href={`https://wa.me/91${b.customer_phone}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-gold underline">
                      <MessageCircle size={12} /> {b.customer_phone}
                    </a>
                  </td>
                  <td className="p-3">{formatBookingDate(b.preferred_date)}</td>
                  <td className="max-w-xs p-3">
                    {b.category_slug && <p className="text-xs text-gold">{CATEGORIES.find((c) => c.slug === b.category_slug)?.name ?? b.category_slug}</p>}
                    <p className="text-brown-light">{b.requirement}</p>
                  </td>
                  <td className="p-3">
                    <select value={b.status} onChange={(e) => change(b.id, e.target.value)} aria-label={`Status for ${b.booking_ref}`}
                      className="rounded-lg border border-beige-dark bg-white px-2 py-1.5 text-sm capitalize outline-none focus:border-gold">
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AdminPagination page={page} pageSize={PAGE_SIZE} total={data.total} onChange={setPage} />
    </div>
  );
}