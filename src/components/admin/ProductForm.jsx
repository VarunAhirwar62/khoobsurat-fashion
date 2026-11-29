import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getAdminProduct, listAdminCategories, saveProduct } from "../../services/adminService";
import { deleteProductImage } from "../../services/storageService";
import FormField, { inputClass } from "../ui/FormField";
import ImageUploader from "./ImageUploader";
import SizeStockEditor from "../../components/admin/SizeStockEditor";
import ColorEditor from "./ColorEditor";

const EMPTY = {
  name: "", description: "", category: "", price: "", originalPrice: "",
  isNew: false, isBestSeller: false, isActive: true,
  sizes: [], colors: [], images: [], trackStock: false, stock: {},
};

function validate(f) {
  const e = {};
  const name = f.name.trim();
  if (name.length < 2 || name.length > 120) e.name = "Enter a product name (2 to 120 characters).";
  if (f.description.length > 2000) e.description = "Description can be up to 2000 characters.";
  if (!f.category) e.category = "Please choose a category.";

  const price = f.price === "" ? null : Number(f.price);
  const orig = f.originalPrice === "" ? null : Number(f.originalPrice);
  if (price !== null && (!Number.isFinite(price) || price <= 0 || price > 1000000)) e.price = "Price must be more than 0 (and at most 10,00,000).";
  if (orig !== null) {
    if (!Number.isFinite(orig) || orig > 1000000) e.originalPrice = "Enter a valid original price.";
    else if (price === null) e.originalPrice = "Enter the selling price first.";
    else if (!e.price && orig <= price) e.originalPrice = "Original price must be higher than the selling price.";
  }
  if (f.trackStock) {
    const keys = f.sizes.length ? f.sizes : [""];
    if (keys.some((k) => f.stock[k] === undefined || f.stock[k] === "")) e.stock = "Enter a stock number for every size (use 0 if none).";
  }
  return e;
}

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [originalImages, setOriginalImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    listAdminCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    getAdminProduct(id)
      .then((p) => {
        if (!active) return;
        if (!p) {
          setNotFound(true);
        } else {
          const inv = p.inventory ?? [];
          setForm({
            name: p.name,
            description: p.description ?? "",
            category: p.category_slug,
            price: p.price != null ? String(p.price) : "",
            originalPrice: p.original_price != null ? String(p.original_price) : "",
            isNew: p.is_new,
            isBestSeller: p.is_best_seller,
            isActive: p.is_active,
            sizes: p.sizes ?? [],
            colors: p.colors ?? [],
            images: p.images ?? [],
            trackStock: inv.length > 0,
            stock: Object.fromEntries(inv.map((r) => [r.size, String(r.quantity)])),
          });
          setOriginalImages(p.images ?? []);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (active) {
          setServerError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const onText = (e) => {
    set({ [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors((p) => ({ ...p, [e.target.name]: undefined }));
  };

  const removeImage = (url) => {
    set({ images: form.images.filter((u) => u !== url) });
    // Naya upload kiya hua aur hata diya gaya: turant storage se bhi hata do
    if (!originalImages.includes(url)) deleteProductImage(url).catch(() => {});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const product = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      category_slug: form.category,
      price: form.price === "" ? null : Number(form.price),
      original_price: form.originalPrice === "" ? null : Number(form.originalPrice),
      is_new: form.isNew,
      is_best_seller: form.isBestSeller,
      is_active: form.isActive,
      sizes: form.sizes,
      colors: form.colors,
      images: form.images,
    };
    const inventory = form.trackStock
      ? (form.sizes.length ? form.sizes : [""]).map((s) => ({ size: s, quantity: Number(form.stock[s] || 0) }))
      : [];

    setSaving(true);
    try {
      await saveProduct(isEdit ? id : null, product, inventory);
      // Save ke baad hataayi gayi purani photos storage se bhi hata do
      await Promise.all(originalImages.filter((u) => !form.images.includes(u)).map((u) => deleteProductImage(u).catch(() => {})));
      navigate("/admin/products");
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  };

  if (loading) return <p className="py-10 text-center text-brown-light" role="status">Loading...</p>;
  if (notFound) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-2xl font-semibold">Product not found</h1>
        <Link to="/admin/products" className="btn-primary mt-5">Back to products</Link>
      </div>
    );
  }

  const card = "space-y-4 rounded-xl bg-white p-5 sm:p-6";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">{isEdit ? "Edit Product" : "Add Product"}</h1>
        <Link to="/admin/products" className="text-sm text-brown-light underline hover:text-gold">Back to products</Link>
      </div>

      <section className={card}>
        <h2 className="text-lg">Basic details</h2>
        <FormField id="name" label="Product name" error={errors.name} required>
          <input id="name" name="name" value={form.name} onChange={onText} maxLength={120} className={inputClass(errors.name)} />
        </FormField>
        <FormField id="category" label="Category" error={errors.category} required>
          <select id="category" name="category" value={form.category} onChange={onText} className={inputClass(errors.category)}>
            <option value="">Select category</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}{c.isActive ? "" : " (hidden)"}</option>)}
          </select>
        </FormField>
        <FormField id="description" label="Description" error={errors.description}>
          <textarea id="description" name="description" rows={5} value={form.description} onChange={onText} maxLength={2000} className={inputClass(errors.description)} />
        </FormField>
      </section>

      <section className={card}>
        <h2 className="text-lg">Pricing</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="price" label="Selling price (₹)" error={errors.price} hint="Leave empty to show 'Price on enquiry' (customers cannot order online).">
            <input id="price" name="price" type="number" min="0" step="0.01" inputMode="decimal" value={form.price} onChange={onText} className={inputClass(errors.price)} />
          </FormField>
          <FormField id="originalPrice" label="Original price (₹)" error={errors.originalPrice} hint="Optional. Shows the discount when higher than the selling price.">
            <input id="originalPrice" name="originalPrice" type="number" min="0" step="0.01" inputMode="decimal" value={form.originalPrice} onChange={onText} className={inputClass(errors.originalPrice)} />
          </FormField>
        </div>
      </section>

      <section className={card}>
        <h2 className="text-lg">Images</h2>
        <ImageUploader images={form.images} onChange={(images) => set({ images })} onRemove={removeImage} />
      </section>

      <section className={card}>
        <h2 className="text-lg">Sizes and stock</h2>
        <div id="stock">
          <SizeStockEditor
            sizes={form.sizes}
            onSizesChange={(sizes) => set({ sizes })}
            trackStock={form.trackStock}
            onTrackChange={(trackStock) => set({ trackStock })}
            stock={form.stock}
            onStockChange={(stock) => set({ stock })}
            error={errors.stock}
          />
        </div>
      </section>

      <section className={card}>
        <h2 className="text-lg">Colors</h2>
        <ColorEditor colors={form.colors} onChange={(colors) => set({ colors })} />
      </section>

      <section className={card}>
        <h2 className="text-lg">Visibility</h2>
        <div className="space-y-2 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.isActive} onChange={(e) => set({ isActive: e.target.checked })} className="accent-brown" /> Visible in the store</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.isNew} onChange={(e) => set({ isNew: e.target.checked })} className="accent-brown" /> Show in "New Arrivals"</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.isBestSeller} onChange={(e) => set({ isBestSeller: e.target.checked })} className="accent-brown" /> Show in "Best Sellers"</label>
        </div>
      </section>

      {serverError && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{serverError}</p>}

      <div className="flex justify-end gap-3">
        <Link to="/admin/products" className="btn-outline px-6 py-2.5">Cancel</Link>
        <button type="submit" disabled={saving} className="btn-primary px-6 py-2.5 disabled:opacity-50">
          {saving ? "Saving..." : isEdit ? "Save Changes" : "Add Product"}
        </button>
      </div>
    </form>
  );
}