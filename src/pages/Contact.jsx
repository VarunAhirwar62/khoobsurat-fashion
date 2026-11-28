import { useState } from "react";
import { MessageCircle } from "lucide-react";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import FormField, { inputClass } from "../components/ui/FormField";
import StoreInfo from "../components/store/StoreInfo";
import StoreMap from "../components/store/StoreMap";
import { buildWhatsAppLink } from "../utils/whatsapp";

export default function Contact() {
  const [form, setForm] = useState({ name: "", message: "" });
  const [errors, setErrors] = useState({});

  const update = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = {};
    if (form.name.trim().length < 2) found.name = "Please enter your name.";
    const msg = form.message.trim();
    if (msg.length < 5 || msg.length > 500) found.message = "Please enter a message (5 to 500 characters).";
    setErrors(found);
    if (Object.keys(found).length) return;

    const text = `Hello Khoobsurat Fashion,\nMy name is ${form.name.trim()}.\n\n${msg}`;
    window.open(buildWhatsAppLink(text), "_blank", "noopener,noreferrer");
  };

  return (
    <section className="container-page py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Contact Us" }]} />
      <h1 className="text-3xl font-semibold sm:text-4xl">Contact Us</h1>
      <p className="mt-2 max-w-2xl text-sm text-brown-light">
        Questions about a product, size or an order? Message us on WhatsApp, call us, or visit the store.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="space-y-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-xl bg-white p-6">
            <h2 className="text-xl">Send us a message</h2>
            <FormField id="name" label="Your name" error={errors.name} required>
              <input id="name" name="name" value={form.name} onChange={update} autoComplete="name"
                aria-invalid={Boolean(errors.name)} className={inputClass(errors.name)} />
            </FormField>
            <FormField id="message" label="Message" error={errors.message} required>
              <textarea id="message" name="message" rows={4} maxLength={500} value={form.message} onChange={update}
                aria-invalid={Boolean(errors.message)} className={inputClass(errors.message)} />
            </FormField>
            <button type="submit" className="btn-primary w-full">
              <MessageCircle size={16} /> Continue on WhatsApp
            </button>
            <p className="text-xs text-brown-light">This opens WhatsApp with your message ready to send.</p>
          </form>
          <StoreInfo />
        </div>
        <StoreMap />
      </div>
    </section>
  );
}