import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { createBooking } from "../../services/bookingService";
import { CATEGORIES } from "../../config/brand";
import { getDateRange, validateBooking } from "../../utils/booking";
import FormField, { inputClass } from "../ui/FormField";

const EMPTY = { name: "", phone: "", date: "", category: "", requirement: "", website: "" };

export default function BookingForm({ onSuccess }) {
  const { user, profile } = useAuth();
  const range = useMemo(() => getDateRange(60), []);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Logged-in customer ki details auto-fill
  useEffect(() => {
    if (!user) return;
    setForm((f) => ({ ...f, name: f.name || profile?.full_name || "", phone: f.phone || profile?.phone || "" }));
  }, [user, profile]);

  const update = (e) => {
    let { name, value } = e.target;
    if (name === "phone") value = value.replace(/[^\d+\s-]/g, "").slice(0, 14);
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
  };

  const blur = (e) => {
    const { name } = e.target;
    setErrors((p) => ({ ...p, [name]: validateBooking(form, range)[name] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const found = validateBooking(form, range);
    setErrors(found);
    const firstKey = Object.keys(found)[0];
    if (firstKey) {
      document.getElementById(firstKey)?.focus();
      return;
    }

    // Honeypot: bots hidden field bhar dete hain. Unhe bina save kiye "success" dikha dete hain.
    if (form.website) {
      onSuccess({ form, bookingRef: null });
      return;
    }

    setSubmitting(true);
    try {
      const saved = await createBooking(form);
      onSuccess({ form, bookingRef: saved?.bookingRef ?? null });
    } catch (err) {
      setServerError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-xl bg-white p-6">
      <FormField id="name" label="Full name" error={errors.name} required>
        <input id="name" name="name" value={form.name} onChange={update} onBlur={blur} autoComplete="name"
          aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined}
          className={inputClass(errors.name)} />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="phone" label="Mobile number" error={errors.phone} hint="10-digit number" required>
          <input id="phone" name="phone" type="tel" inputMode="tel" value={form.phone} onChange={update} onBlur={blur}
            autoComplete="tel" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "phone-error" : undefined}
            className={inputClass(errors.phone)} />
        </FormField>
        <FormField id="date" label="Preferred date" error={errors.date} required>
          <input id="date" name="date" type="date" min={range.min} max={range.max} value={form.date}
            onChange={update} onBlur={blur} aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? "date-error" : undefined} className={inputClass(errors.date)} />
        </FormField>
      </div>

      <FormField id="category" label="Interested in (optional)">
        <select id="category" name="category" value={form.category} onChange={update} className={inputClass(false)}>
          <option value="">Not sure yet</option>
          {CATEGORIES.filter((c) => c.slug !== "new-arrivals").map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </FormField>

      <FormField id="requirement" label="What are you looking for?" error={errors.requirement}
        hint="Occasion, style, colors, or anything we should keep ready" required>
        <textarea id="requirement" name="requirement" rows={4} maxLength={500} value={form.requirement}
          onChange={update} onBlur={blur} aria-invalid={Boolean(errors.requirement)}
          aria-describedby={errors.requirement ? "requirement-error" : undefined}
          className={inputClass(errors.requirement)} />
      </FormField>

      {/* Honeypot: asli user ko dikhta nahi */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={update} />
        </label>
      </div>

      {serverError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverError}</p>}

      <button type="submit" disabled={submitting} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50">
        {submitting ? "Please wait..." : "Request Appointment"}
      </button>
    </form>
  );
}