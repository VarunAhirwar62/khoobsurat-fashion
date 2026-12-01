import { useEffect, useState } from "react";
import { Check, EyeOff, Trash2 } from "lucide-react";
import { deleteReviewAdmin, listAdminReviews, setReviewStatus } from "../../services/reviewService";
import { StarRating } from "../../components/reviews/StarRating";
import AdminPagination from "../../components/admin/AdminPagination";
import Modal from "../../components/ui/Modal";

const PAGE_SIZE = 15;
const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });
const BADGE = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  hidden: "bg-beige text-brown-light",
};

export default function ReviewsAdmin() {
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ reviews: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    listAdminReviews({ status, page, pageSize: PAGE_SIZE })
      .then((r) => active && (setData(r), setError(""), setLoading(false)))
      .catch((err) => active && (setError(err.message), setLoading(false)));
    return () => {
      active = false;
    };
  }, [status, page, version]);

  const reload = () => setVersion((v) => v + 1);

  const change = async (id, next) => {
    try {
      await setReviewStatus(id, next);
      reload();
    } catch (err) {
      setError(err.message);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await deleteReviewAdmin(toDelete.id);
      setToDelete(null);
      reload();
    } catch (err) {
      setError(err.message);
      setToDelete(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold">Reviews</h1>
        <p className="text-sm text-brown-light">
          Approve genuine reviews. Hide only reviews that are abusive, false, irrelevant or share personal details. Please do not hide honest negative reviews.
        </p>
      </div>

      <select value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))} aria-label="Filter by status"
        className="rounded-full border border-beige-dark bg-white px-4 py-2.5 text-sm capitalize outline-none focus:border-gold">
        <option value="pending">Waiting for approval</option>
        <option value="approved">Approved</option>
        <option value="hidden">Hidden</option>
        <option value="">All</option>
      </select>

      {error && <p role="alert" className="rounded-xl bg-white p-4 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="py-10 text-center text-brown-light" role="status">Loading...</p>
      ) : data.reviews.length === 0 ? (
        <p className="rounded-xl bg-white p-10 text-center text-sm text-brown-light">No reviews here.</p>
      ) : (
        <ul className="space-y-4">
          {data.reviews.map((r) => (
            <li key={r.id} className="rounded-xl bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{r.productName}</p>
                  <p className="text-xs text-brown-light">
                    {r.name} · Order {r.orderNumber || "-"} · {dateFormat.format(new Date(r.createdAt))}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${BADGE[r.status]}`}>{r.status}</span>
              </div>

              <StarRating value={r.rating} className="mt-3" />
              {r.comment && <p className="mt-2 whitespace-pre-line text-sm text-brown-light">{r.comment}</p>}

              {r.images.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {r.images.map((url, i) => (
                    <li key={url}>
                      <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Open photo ${i + 1} in a new tab`}
                        className="block h-24 w-20 overflow-hidden rounded-lg border border-beige">
                        <img src={url} alt="" loading="lazy" className="h-full w-full object-cover" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {r.status !== "approved" && (
                  <button type="button" onClick={() => change(r.id, "approved")} className="btn-primary px-4 py-2"><Check size={15} /> Approve</button>
                )}
                {r.status !== "hidden" && (
                  <button type="button" onClick={() => change(r.id, "hidden")} className="btn-outline px-4 py-2"><EyeOff size={15} /> Hide</button>
                )}
                <button type="button" onClick={() => setToDelete(r)} className="btn-outline px-4 py-2 hover:!bg-red-700 hover:!text-white"><Trash2 size={15} /> Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AdminPagination page={page} pageSize={PAGE_SIZE} total={data.total} onChange={setPage} />

      <Modal open={Boolean(toDelete)} title="Delete review?" onClose={() => !busy && setToDelete(null)}>
        <p className="text-sm text-brown-light">
          This review and its photos will be permanently deleted. The customer will not be able to review this product again only if you hide it instead. If a review is just not suitable to show, use Hide.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={() => setToDelete(null)} disabled={busy} className="btn-outline px-5 py-2">Cancel</button>
          <button type="button" onClick={confirmDelete} disabled={busy} className="btn bg-red-700 px-5 py-2 text-white hover:bg-red-800 disabled:opacity-50">{busy ? "Deleting..." : "Delete"}</button>
        </div>
      </Modal>
    </div>
  );
}