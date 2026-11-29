import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import { deleteProduct, listAdminCategories, listAdminProducts, setProductActive } from "../../services/adminService";
import { formatPrice } from "../../utils/pricing";
import Modal from "../../components/ui/Modal";
import ImagePlaceholder from "../../components/ui/ImagePlaceholder";
import DemoBadge from "../../components/ui/DemoBadge";
import AdminPagination from "../../components/admin/AdminPagination";

const PAGE_SIZE = 15;
const selectClass = "rounded-full border border-beige-dark bg-white px-4 py-2.5 text-sm outline-none focus:border-gold";

function stockText(stock) {
  if (!stock.length) return <span className="text-brown-light">Not tracked</span>;
  const total = stock.reduce((n, r) => n + r.quantity, 0);
  const low = stock.some((r) => r.quantity <= 5);
  return <span className={low ? "font-medium text-amber-700" : ""}>{total} in stock{low ? " (low)" : ""}</span>;
}

export default function ProductsAdmin() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ products: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    listAdminCategories().then(setCategories).catch(() => {});
  }, []);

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
    listAdminProducts({ search: debounced, category, status, page, pageSize: PAGE_SIZE })
      .then((r) => active && (setData(r), setError(""), setLoading(false)))
      .catch((err) => active && (setError(err.message), setLoading(false)));
    return () => {
      active = false;
    };
  }, [debounced, category, status, page, version]);

  const reload = () => setVersion((v) => v + 1);

  const toggleActive = async (p) => {
    try {
      await setProductActive(p.id, !p.isActive);
      reload();
    } catch (err) {
      setError(err.message);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await deleteProduct(toDelete.id, toDelete.images);
      setToDelete(null);
      reload();
    } catch (err) {
      setError(err.message);
      setToDelete(null);
    } finally {
      setBusy(false);
    }
  };

  const catName = (slug) => categories.find((c) => c.slug === slug)?.name ?? slug;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Products</h1>
        <Link to="/admin/products/new" className="btn-primary px-5 py-2.5"><Plus size={16} /> Add Product</Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative sm:w-72">
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name" aria-label="Search products"
            className="w-full rounded-full border border-beige-dark bg-white py-2.5 pl-4 pr-10 text-sm outline-none focus:border-gold" />
          <Search size={17} className="absolute right-4 top-1/2 -translate-y-1/2 text-brown-light" />
        </div>
        <select value={category} onChange={(e) => (setCategory(e.target.value), setPage(1))} aria-label="Filter by category" className={selectClass}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <select value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))} aria-label="Filter by visibility" className={selectClass}>
          <option value="">All visibility</option>
          <option value="active">Visible</option>
          <option value="hidden">Hidden</option>
        </select>
      </div>

      {error && <p role="alert" className="rounded-xl bg-white p-4 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-xl bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-beige text-xs uppercase text-brown-light">
            <tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Visibility</th><th className="p-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-beige">
            {loading ? (
              <tr><td colSpan={6} className="p-8 text-center text-brown-light">Loading...</td></tr>
            ) : data.products.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-brown-light">No products found.</td></tr>
            ) : (
              data.products.map((p) => (
                <tr key={p.id}>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="h-14 w-11 shrink-0 overflow-hidden rounded"><ImagePlaceholder src={p.images[0]} alt="" /></div>
                      <div><p className="font-medium">{p.name}</p>{p.isDemo && <DemoBadge />}</div>
                    </div>
                  </td>
                  <td className="p-3">{catName(p.category)}</td>
                  <td className="p-3">{p.price != null ? formatPrice(p.price) : <span className="text-brown-light">On enquiry</span>}</td>
                  <td className="p-3">{stockText(p.stock)}</td>
                  <td className="p-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.isActive ? "bg-green-100 text-green-800" : "bg-beige text-brown-light"}`}>{p.isActive ? "Visible" : "Hidden"}</span>
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => toggleActive(p)} aria-label={p.isActive ? "Hide product" : "Show product"} title={p.isActive ? "Hide" : "Show"} className="p-2 text-brown-light hover:text-gold">
                        {p.isActive ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                      <Link to={`/admin/products/${p.id}`} aria-label={`Edit ${p.name}`} title="Edit" className="p-2 text-brown-light hover:text-gold"><Pencil size={17} /></Link>
                      <button type="button" onClick={() => setToDelete(p)} aria-label={`Delete ${p.name}`} title="Delete" className="p-2 text-brown-light hover:text-red-700"><Trash2 size={17} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AdminPagination page={page} pageSize={PAGE_SIZE} total={data.total} onChange={setPage} />

      <Modal open={Boolean(toDelete)} title="Delete product?" onClose={() => !busy && setToDelete(null)}>
        <p className="text-sm text-brown-light">
          <strong className="text-brown">{toDelete?.name}</strong> will be permanently deleted along with its images and stock. Past orders keep their own details. If you only want to take it off the store for now, use Hide instead.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={() => setToDelete(null)} disabled={busy} className="btn-outline px-5 py-2">Cancel</button>
          <button type="button" onClick={confirmDelete} disabled={busy} className="btn bg-red-700 px-5 py-2 text-white hover:bg-red-800 disabled:opacity-50">{busy ? "Deleting..." : "Delete"}</button>
        </div>
      </Modal>
    </div>
  );
}