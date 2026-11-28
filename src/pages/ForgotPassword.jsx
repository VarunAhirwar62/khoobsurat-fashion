import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthCard from "../components/auth/AuthCard";
import FormField, { inputClass } from "../components/ui/FormField";

export default function ForgotPassword() {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setSubmitting(true);
    try {
      await sendPasswordReset(email);
      setSent(true); // hamesha same message: email registered ho ya na ho
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard
      title="Forgot Password"
      subtitle="Enter your email and we will send you a reset link."
      footer={<Link to="/login" className="text-gold underline">Back to login</Link>}
    >
      {sent ? (
        <p role="status" className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
          If an account exists for that email, a password reset link is on its way. Please check your inbox and spam folder.
        </p>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField id="email" label="Email" error={error} required>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email"
              aria-invalid={Boolean(error)} className={inputClass(error)} />
          </FormField>
          <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-50">
            {submitting ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
      )}
    </AuthCard>
  );
}