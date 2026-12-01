import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { MailCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { validateRegister } from "../utils/authValidators";
import AuthCard from "../components/auth/AuthCard";
import FormField, { inputClass } from "../components/ui/FormField";
import PasswordInput from "../components/ui/PasswordInput";

const EMPTY = { fullName: "", email: "", phone: "", password: "", confirm: "" };

export default function Register() {
  const { user, loading, signUp } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState("");

  if (!loading && user) return <Navigate to="/account" replace />;

  if (sentTo) {
    return (
      <AuthCard title="Check Your Email" footer={<Link to="/login" className="text-gold underline">Go to login</Link>}>
        <div className="text-center">
          <MailCheck size={44} className="mx-auto text-gold" />
          <p className="mt-4 text-sm text-brown-light">
            We have sent a confirmation link to <strong className="text-brown">{sentTo}</strong>. Please click it to activate your account, then log in. Check your spam folder if you do not see it.
          </p>
        </div>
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
    const found = validateRegister(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const { needsConfirmation } = await signUp(form);
      if (needsConfirmation) setSentTo(form.email.trim());
      // Confirmation band ho to user turant login ho jata hai aur upar wala Navigate chalta hai.
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard
      title="Create Account"
      subtitle="Track your orders and checkout faster."
      footer={<>Already have an account? <Link to="/login" className="text-gold underline">Log in</Link></>}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField id="fullName" label="Full name" error={errors.fullName} required>
          <input id="fullName" name="fullName" value={form.fullName} onChange={update} autoComplete="name"
            aria-invalid={Boolean(errors.fullName)} className={inputClass(errors.fullName)} />
        </FormField>
        <FormField id="email" label="Email" error={errors.email} required>
          <input id="email" name="email" type="email" value={form.email} onChange={update} autoComplete="email"
            aria-invalid={Boolean(errors.email)} className={inputClass(errors.email)} />
        </FormField>
        <FormField id="phone" label="Mobile number (optional)" error={errors.phone} hint="10-digit number">
          <input id="phone" name="phone" type="tel" value={form.phone} onChange={update} autoComplete="tel"
            aria-invalid={Boolean(errors.phone)} className={inputClass(errors.phone)} />
        </FormField>
        <FormField id="password" label="Password" error={errors.password} hint="At least 8 characters, with a letter and a number" required>
          <PasswordInput id="password" name="password" value={form.password} onChange={update} error={errors.password} autoComplete="new-password" />
        </FormField>
        <FormField id="confirm" label="Confirm password" error={errors.confirm} required>
          <PasswordInput id="confirm" name="confirm" value={form.confirm} onChange={update} error={errors.confirm} autoComplete="new-password" />
        </FormField>

        {serverError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverError}</p>}

        <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-50">
          {submitting ? "Creating account..." : "Create Account"}
        </button>
                <p className="text-center text-xs text-brown-light">
          By creating an account you agree to our{" "}
          <Link to="/terms" target="_blank" rel="noopener noreferrer" className="text-gold underline">Terms</Link> and{" "}
          <Link to="/privacy" target="_blank" rel="noopener noreferrer" className="text-gold underline">Privacy Policy</Link>.
        </p>
      </form>
    </AuthCard>
  );
}