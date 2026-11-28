import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { validateLogin } from "../utils/authValidators";
import AuthCard from "../components/auth/AuthCard";
import FormField, { inputClass } from "../components/ui/FormField";
import PasswordInput from "../components/ui/PasswordInput";

export default function Login() {
  const { user, loading, signIn } = useAuth();
  const location = useLocation();
  const from = location.state?.from?.pathname ?? "/account";

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to={from} replace />;

  const update = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    const found = validateLogin(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await signIn(form.email, form.password); // success par user set hota hai aur upar wala Navigate chalta hai
    } catch (err) {
      setServerError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <AuthCard
      title="Welcome Back"
      subtitle="Log in to see your orders and checkout faster."
      footer={<>New here? <Link to="/register" className="text-gold underline">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField id="email" label="Email" error={errors.email} required>
          <input id="email" name="email" type="email" value={form.email} onChange={update} autoComplete="email"
            aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined}
            className={inputClass(errors.email)} />
        </FormField>
        <FormField id="password" label="Password" error={errors.password} required>
          <PasswordInput id="password" name="password" value={form.password} onChange={update} error={errors.password} autoComplete="current-password" />
        </FormField>

        <div className="text-right text-sm">
          <Link to="/forgot-password" className="text-gold underline">Forgot password?</Link>
        </div>

        {serverError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverError}</p>}

        <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-50">
          {submitting ? "Logging in..." : "Log In"}
        </button>
      </form>
    </AuthCard>
  );
}