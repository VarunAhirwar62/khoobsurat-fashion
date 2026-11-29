import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { deleteCategory, listAdminCategories, saveCategory } from "../../services/adminService";
import Modal from "../../components/ui/Modal";
import FormField, { inputClass } from "../../components/ui/FormField";

const EMPTY = { slug: "", name: "", blurb: "", sortOrder: "0", isActive: true };
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

export default function CategoriesAdmin() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [editing, setEditing] = useState(null); // { isNew, form }
  const [slugTouched, setSlugTouched] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    listAdminCategories()
      .then((r) => active && (setItems(r), setError(""), setLoading(false)))
      .catch((err) => active && (setError(err.message), setLoading(false)));
    return () => {
      active = false;
    };
  }, [version]);

  const reload = () => setVersion((v) => v + 1);

  const openNew = () => {
    setEditing({ isNew: true, form: EMPTY });
    setSlugTouched(false);
    setErrors({});
    setServerError("");
  };
  const openEdit = (c) => {
    setEditing({ isNew: false, form: { slug: c.slug, name: c.name, blurb: c.blurb, sortOrder: String(c.sortOrder), isActive: c.isActive } });
    setErrors({});
    setServerError("");
  };

  const setField = (name, value) => {
    setEditing((ed) => {
      const form = { ...ed.form, [name]: value };
      if (name === "name" && ed.isNew && !slugTouched) form.slug = slugify(value);
      return { ...ed, form };
    });
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const f = editing.form;
    const found = {};
    if (f.name.trim().length < 2 || f.name.trim().length > 40) found.name = "Enter a name (2 to 40 characters).";
    if (editing.isNew) {
      if (!SLUG_RE.test(f.slug) || f.slug.length > 40) found.slug = "Use lowercase letters, numbers and hyphens only.";
      else if (f.slug === "new-arrivals") found.slug = "This name is reserved.";
    }
    if (f.blurb.length > 80) found.blurb = "Keep it under 80 characters.";
    if (!/^\d{1,3}$/.test(f.sortOrder)) found.sortOrder = "Enter a number from 0 to 999.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setServerError("");
    try {
      await saveCategory(f, editing.isNew);
      setEditing(null);
      reload();
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await deleteCategory(toDelete.slug);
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Categories</h1>
          <p className="text-sm text-brown-light">"New Arrivals" is automatic (products marked as new), so it is not listed here.</p>
        </div>
        <button type="button" onClick={openNew} className="btn-primary px-5 py-2.5"><Plus size={16} /> Add Category</button>
      </div>

      {error && <p role="alert" className="rounded-xl bg-white p-4 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-xl bg-white">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-beige text-xs uppercase text-brown-light">
            <tr><th className="p-3">Name</th><th className="p-3">Products</th><th className="p-3">Order</th><th className="p-3">Visibility</th><th className="p-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-beige">
            {loading ? (
              <tr><td colSpan={5} className="p-8 text-center text-brown-light">Loading...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={5} className="p-8 text-center text-brown-light">No categories yet.</td></tr>
            ) : (
              items.map((c) => (
                <tr key={c.slug}>
                  <td className="p-3"><p className="font-medium">{c.name}</p><p className="text-xs text-brown-light">/{c.slug}</p></td>
                  <td className="p-3">{c.productCount}</td>
                  <td className="p-3">{c.sortOrder}</td>
                  <td className="p-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${c.isActive ? "bg-green-100 text-green-800" : "bg-beige text-brown-light"}`}>{c.isActive ? "Visible" : "Hidden"}</span></td>
                  <td className="p-3">
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => openEdit(c)} aria-label={`Edit ${c.name}`} className="p-2 text-brown-light hover:text-gold"><Pencil size={17} /></button>
                      <button type="button" onClick={() => setToDelete(c)} aria-label={`Delete ${c.name}`} className="p-2 text-brown-light hover:text-red-700"><Trash2 size={17} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal open={Boolean(editing)} title={editing?.isNew ? "Add category" : "Edit category"} onClose={() => !saving && setEditing(null)}>
        {editing && (
          <form onSubmit={handleSave} noValidate className="space-y-4">
            <FormField id="cat-name" label="Name" error={errors.name} required>
              <input id="cat-name" value={editing.form.name} onChange={(e) => setField("name", e.target.value)} maxLength={40} className={inputClass(errors.name)} />
            </FormField>
            <FormField id="cat-slug" label="URL name" error={errors.slug} hint={editing.isNew ? "Used in the web address. Cannot be changed later." : "Cannot be changed."}>
              <input id="cat-slug" value={editing.form.slug} disabled={!editing.isNew} maxLength={40}
                onChange={(e) => (setSlugTouched(true), setField("slug", e.target.value))} className={`${inputClass(errors.slug)} disabled:bg-cream`} />
            </FormField>
            <FormField id="cat-blurb" label="Short tagline (optional)" error={errors.blurb}>
              <input id="cat-blurb" value={editing.form.blurb} onChange={(e) => setField("blurb", e.target.value)} maxLength={80} className={inputClass(errors.blurb)} />
            </FormField>
            <FormField id="cat-order" label="Display order" error={errors.sortOrder} hint="Smaller numbers come first.">
              <input id="cat-order" inputMode="numeric" value={editing.form.sortOrder} onChange={(e) => setField("sortOrder", e.target.value.replace(/\D/g, "").slice(0, 3))} className={inputClass(errors.sortOrder)} />
            </FormField>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={editing.form.isActive} onChange={(e) => setField("isActive", e.target.checked)} className="accent-brown" /> Visible in the store
            </label>
            {serverError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverError}</p>}
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} disabled={saving} className="btn-outline px-5 py-2">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary px-5 py-2 disabled:opacity-50">{saving ? "Saving..." : "Save"}</button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={Boolean(toDelete)} title="Delete category?" onClose={() => !busy && setToDelete(null)}>
        <p className="text-sm text-brown-light">
          <strong className="text-brown">{toDelete?.name}</strong> will be deleted. A category that still has products cannot be deleted. Hide it instead if you only want to remove it from the store.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={() => setToDelete(null)} disabled={busy} className="btn-outline px-5 py-2">Cancel</button>
          <button type="button" onClick={confirmDelete} disabled={busy} className="btn bg-red-700 px-5 py-2 text-white hover:bg-red-800 disabled:opacity-50">{busy ? "Deleting..." : "Delete"}</button>
        </div>
      </Modal>
    </div>
  );
}