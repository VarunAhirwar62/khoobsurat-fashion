import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { validatePassword } from "../utils/authValidators";
import AuthCard from "../components/auth/AuthCard";
import FormField from "../components/ui/FormField";
import PasswordInput from "../components/ui/PasswordInput";

export default function ResetPassword() {
  const { user, loading, updatePassword } = useAuth();
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  if (loading) {
    return <section className="container-page py-24 text-center text-brown-light" role="status">Loading...</section>;
  }

  // Reset link se aane par Supabase ek temporary session bana deta hai
  if (!user) {
    return (
      <AuthCard title="Link Expired" footer={<Link to="/forgot-password" className="text-gold underline">Request a new link</Link>}>
        <p className="text-center text-sm text-brown-light">This password reset link is invalid or has expired.</p>
      </AuthCard>
    );
  }

  if (done) {
    return (
      <AuthCard title="Password Updated">
        <p className="text-center text-sm text-brown-light">Your password has been changed.</p>
        <Link to="/account" className="btn-primary mt-5 w-full">Go to My Account</Link>
      </AuthCard>
    );
  }

  const update = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    const found = {};
    const pw = validatePassword(form.password);
    if (pw) found.password = pw;
    if (form.confirm !== form.password) found.confirm = "Passwords do not match.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await updatePassword(form.password);
      setDone(true);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard title="Set New Password">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField id="password" label="New password" error={errors.password} hint="At least 8 characters, with a letter and a number" required>
          <PasswordInput id="password" name="password" value={form.password} onChange={update} error={errors.password} autoComplete="new-password" />
        </FormField>
        <FormField id="confirm" label="Confirm new password" error={errors.confirm} required>
          <PasswordInput id="confirm" name="confirm" value={form.confirm} onChange={update} error={errors.confirm} autoComplete="new-password" />
        </FormField>
        {serverError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverError}</p>}
        <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-50">
          {submitting ? "Saving..." : "Update Password"}
        </button>
      </form>
    </AuthCard>
  );
}