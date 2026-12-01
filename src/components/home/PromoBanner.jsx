import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import ImagePlaceholder from "../ui/ImagePlaceholder";
import { BRAND } from "../../config/brand";
import { PROMO_IMAGE } from "../../config/siteImages";

export default function PromoBanner() {
  return (
    <section className="section-space">
      <div className="container-page">
        <div className="grid overflow-hidden rounded-2xl bg-gradient-to-br from-beige to-beige-dark md:grid-cols-2">
          <div className="flex flex-col justify-center px-6 py-12 text-center sm:px-12 md:text-left">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.35em] text-gold">Store Experience</p>
            <h2 className="text-3xl font-semibold sm:text-4xl">Book a Personal Styling Visit</h2>
            <p className="mt-3 max-w-lg text-sm text-brown-light sm:text-base">
              Pick your preferred date and tell us what you are looking for. We will have options ready for you
              at our Misrod store.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
              <Link to="/book-appointment" className="btn-primary">Book Appointment</Link>
              <a href={BRAND.whatsappLink} target="_blank" rel="noopener noreferrer" className="btn-outline">
                <MessageCircle size={16} /> WhatsApp Us
              </a>
            </div>
          </div>
          <div className="min-h-[220px] md:min-h-[360px]">
            <img
            src="/images/categories/Appointment banner.jpg" alt="Inside the Khoobsurat Fashion store" tone={["#E3CFB4", "#B08D57"]} />
          </div>
        </div>
      </div>
    </section>
  );
}