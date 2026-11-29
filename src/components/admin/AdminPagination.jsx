export default function AdminPagination({ page, pageSize, total, onChange }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between text-sm">
      <span className="text-brown-light">Page {page} of {pages} · {total} total</span>
      <div className="flex gap-2">
        <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} className="btn-outline px-4 py-2 disabled:opacity-40">Previous</button>
        <button type="button" disabled={page >= pages} onClick={() => onChange(page + 1)} className="btn-outline px-4 py-2 disabled:opacity-40">Next</button>
      </div>
    </div>
  );
}