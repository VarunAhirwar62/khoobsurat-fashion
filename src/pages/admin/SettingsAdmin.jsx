import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { getAdminSettings, saveSettings } from "../../services/adminService";
import { buildUpiLink } from "../../utils/upi";
import FormField, { inputClass } from "../../components/ui/FormField";

const UPI_RE = /^[A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9]{1,31}$/;
const MONEY_RE = /^\d{1,6}(\.\d{1,2})?$/;

function validate(f) {
  const e = {};
  if (!MONEY_RE.test(f.flatShipping)) e.flatShipping = "Enter a valid amount (use 0 for free shipping).";
  if (f.freeAbove !== "" && !MONEY_RE.test(f.freeAbove)) e.freeAbove = "Enter a valid amount, or leave it empty.";
  const upi = f.upiId.trim();
  if (upi && !UPI_RE.test(upi)) e.upiId = "Enter a valid UPI ID (like name@bank).";
  if (f.upiEnabled && !upi) e.upiId = "Enter the UPI ID to turn on UPI payments.";
  if (f.upiName.trim().length > 60) e.upiName = "Name can be up to 60 characters.";
  return e;
}

export default function SettingsAdmin() {
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getAdminSettings()
      .then((s) => {
        if (!active) return;
        setForm({
          flatShipping: String(s.flatShipping),
          freeAbove: s.freeAbove != null ? String(s.freeAbove) : "",
          upiEnabled: s.upiEnabled,
          upiId: s.upiId,
          upiName: s.upiName,
        });
      })
      .catch((err) => active && setMessage({ type: "error", text: err.message }));
    return () => {
      active = false;
    };
  }, []);

  if (!form) {
    return message.text
      ? <p role="alert" className="rounded-xl bg-white p-6 text-red-700">{message.text}</p>
      : <p className="py-10 text-center text-brown-light" role="status">Loading...</p>;
  }

  const set = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
    setMessage({ type: "", text: "" });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await saveSettings(form);
      setMessage({ type: "success", text: "Settings saved." });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const upiValid = UPI_RE.test(form.upiId.trim());
  const card = "space-y-4 rounded-xl bg-white p-5 sm:p-6";

  return (
    <form onSubmit={handleSave} noValidate className="max-w-2xl space-y-5">
      <h1 className="text-3xl font-semibold">Settings</h1>

      <section className={card}>
        <h2 className="text-lg">Shipping</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="flatShipping" label="Shipping charge (₹)" error={errors.flatShipping} hint="Use 0 for free shipping on every order.">
            <input id="flatShipping" inputMode="decimal" value={form.flatShipping} onChange={(e) => set("flatShipping", e.target.value)} className={inputClass(errors.flatShipping)} />
          </FormField>
          <FormField id="freeAbove" label="Free shipping above (₹)" error={errors.freeAbove} hint="Optional. Leave empty if there is no free-shipping limit.">
            <input id="freeAbove" inputMode="decimal" value={form.freeAbove} onChange={(e) => set("freeAbove", e.target.value)} className={inputClass(errors.freeAbove)} />
          </FormField>
        </div>
      </section>

      <section className={card}>
        <h2 className="text-lg">UPI payments</h2>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={form.upiEnabled} onChange={(e) => set("upiEnabled", e.target.checked)} className="accent-brown" />
          Accept payments by UPI at checkout
        </label>
        <FormField id="upiId" label="Shop UPI ID" error={errors.upiId} hint="Example: shopname@bank. Money goes directly to this account.">
          <input id="upiId" value={form.upiId} onChange={(e) => set("upiId", e.target.value.trim())} autoComplete="off" className={inputClass(errors.upiId)} />
        </FormField>
        <FormField id="upiName" label="Name shown to customers (optional)" error={errors.upiName} hint="Usually the shop or owner name registered with the UPI ID.">
          <input id="upiName" value={form.upiName} onChange={(e) => set("upiName", e.target.value)} maxLength={60} className={inputClass(errors.upiName)} />
        </FormField>

        {upiValid && (
          <div className="flex flex-col items-center gap-2 rounded-lg bg-cream p-4 sm:flex-row sm:gap-5">
            <div className="rounded-lg bg-white p-2">
              <QRCodeSVG value={buildUpiLink({ upiId: form.upiId.trim(), payeeName: form.upiName })} size={120} level="M" marginSize={1} title="UPI QR preview" />
            </div>
            <p className="text-xs text-brown-light">
              Test preview: scan this with another phone's UPI app and check that the correct name and account appear. Do not pay. Save to apply.
            </p>
          </div>
        )}
        <p className="text-xs text-brown-light">
          Orders paid by UPI stay "Pending" until you check your bank or UPI app and mark them Paid in Orders.
        </p>
      </section>

      {message.text && (
        <p role={message.type === "error" ? "alert" : "status"} className={`rounded-xl p-4 text-sm ${message.type === "error" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>
          {message.text}
        </p>
      )}

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn-primary px-6 py-2.5 disabled:opacity-50">
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </form>
  );
}