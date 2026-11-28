import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { BRAND } from "../../config/brand";

export default function PromoBanner() {
  return (
    <section className="section-space">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-beige to-beige-dark px-6 py-12 text-center sm:px-12 sm:py-16">
          <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full border border-gold/40" aria-hidden="true" />
          <div className="absolute -bottom-12 -right-12 h-52 w-52 rounded-full border border-gold/40" aria-hidden="true" />
          <div className="relative">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.35em] text-gold">Store Experience</p>
            <h2 className="text-3xl font-semibold sm:text-4xl">Book a Personal Styling Visit</h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-brown-light sm:text-base">
              Pick your preferred date and tell us what you are looking for. We will have options ready
              for you at our Misrod store.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/book-appointment" className="btn-primary">Book Appointment</Link>
              <a href={BRAND.whatsappLink} target="_blank" rel="noopener noreferrer" className="btn-outline">
                <MessageCircle size={16} /> WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}