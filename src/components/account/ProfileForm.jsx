import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { updateProfile } from "../../services/accountService";
import { validateProfile } from "../../utils/authValidators";
import FormField, { inputClass } from "../ui/FormField";

export default function ProfileForm() {
  const { user, profile, refreshProfile } = useAuth();
  const [form, setForm] = useState({ fullName: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({ fullName: profile?.full_name ?? "", phone: profile?.phone ?? "" });
  }, [profile]);

  const update = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    const found = validateProfile(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await updateProfile(form);
      await refreshProfile();
      setMessage({ type: "success", text: "Your profile has been updated." });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-lg space-y-4 rounded-xl bg-white p-6">
      <FormField id="email" label="Email" hint="Your email cannot be changed here.">
        <input id="email" value={user?.email ?? ""} disabled className={`${inputClass(false)} bg-cream`} />
      </FormField>
      <FormField id="fullName" label="Full name" error={errors.fullName} required>
        <input id="fullName" name="fullName" value={form.fullName} onChange={update} autoComplete="name" className={inputClass(errors.fullName)} />
      </FormField>
      <FormField id="phone" label="Mobile number" error={errors.phone} hint="10-digit number (optional)">
        <input id="phone" name="phone" type="tel" value={form.phone} onChange={update} autoComplete="tel" className={inputClass(errors.phone)} />
      </FormField>

      {message.text && (
        <p role={message.type === "error" ? "alert" : "status"} className={`rounded-lg p-3 text-sm ${message.type === "error" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>
          {message.text}
        </p>
      )}
      <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}