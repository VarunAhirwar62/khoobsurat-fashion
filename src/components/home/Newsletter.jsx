import { useState } from "react";
import SectionHeading from "../ui/SectionHeading";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ type: "", message: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!valid) {
      setStatus({ type: "error", message: "Please enter a valid email address." });
      return;
    }
    // NOTE: Abhi email kahin save nahi hota. Step 5 mein Supabase table se connect karenge.
    setStatus({ type: "success", message: "Thank you for subscribing!" });
    setEmail("");
  };

  return (
    <section className="section-space bg-brown text-cream">
      <div className="container-page max-w-2xl">
        <SectionHeading
          light
          eyebrow="Stay Connected"
          title="Join Our Newsletter"
          subtitle="Be the first to know about new arrivals and store updates."
        />
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="newsletter-email" className="sr-only">Email address</label>
          <input
            id="newsletter-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address"
            className="flex-1 rounded-full bg-cream px-5 py-3 text-sm text-brown outline-none focus:ring-2 focus:ring-gold"
          />
          <button type="submit" className="btn-gold">Subscribe</button>
        </form>
        {status.message && (
          <p role="status" className={`mt-3 text-center text-sm ${status.type === "error" ? "text-red-300" : "text-gold"}`}>
            {status.message}
          </p>
        )}
      </div>
    </section>
  );
}