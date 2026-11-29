import { useState } from "react";

const PRESETS = ["S", "M", "L", "XL", "XXL"];

export default function SizeStockEditor({ sizes, onSizesChange, trackStock, onTrackChange, stock, onStockChange, error }) {
  const [custom, setCustom] = useState("");
  const shown = [...PRESETS, ...sizes.filter((s) => !PRESETS.includes(s))];

  const toggle = (s) => onSizesChange(sizes.includes(s) ? sizes.filter((x) => x !== s) : [...sizes, s]);

  const addCustom = () => {
    const v = custom.trim();
    if (!v || v.length > 20 || sizes.includes(v) || sizes.length >= 12) return;
    onSizesChange([...sizes, v]);
    setCustom("");
  };

  const setQty = (key, value) => onStockChange({ ...stock, [key]: value.replace(/\D/g, "").slice(0, 6) });
  const stockKeys = sizes.length ? sizes : [""];

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-medium">Sizes</p>
        <div className="flex flex-wrap gap-2">
          {shown.map((s) => (
            <button key={s} type="button" aria-pressed={sizes.includes(s)} onClick={() => toggle(s)}
              className={`h-10 min-w-[44px] rounded-md border px-3 text-sm transition ${sizes.includes(s) ? "border-brown bg-brown text-cream" : "border-beige-dark bg-white hover:border-brown"}`}>
              {s}
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={20} placeholder="Custom size (e.g. 3XL, Free Size)"
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustom())}
            className="w-full max-w-xs rounded-lg border border-beige-dark bg-white px-3 py-2 text-sm outline-none focus:border-gold" />
          <button type="button" onClick={addCustom} className="btn-outline px-4 py-2">Add</button>
        </div>
        <p className="mt-2 text-xs text-brown-light">Leave sizes empty for items without sizes, like sarees.</p>
      </div>

      <div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={trackStock} onChange={(e) => onTrackChange(e.target.checked)} className="accent-brown" />
          Track stock for this product
        </label>
        <p className="mt-1 text-xs text-brown-light">
          When on, stock reduces with every order and customers cannot order more than what is left. When off, there is no limit.
        </p>

        {trackStock && (
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {stockKeys.map((key) => (
              <label key={key || "total"} className="text-sm">
                <span className="mb-1 block text-brown-light">{key ? `Size ${key}` : "Total stock"}</span>
                <input inputMode="numeric" value={stock[key] ?? ""} onChange={(e) => setQty(key, e.target.value)}
                  className="w-full rounded-lg border border-beige-dark bg-white px-3 py-2 text-sm outline-none focus:border-gold" />
              </label>
            ))}
          </div>
        )}
        {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
      </div>
    </div>
  );
}