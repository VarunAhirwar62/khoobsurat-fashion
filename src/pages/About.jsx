import { Link } from "react-router-dom";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import { BRAND, CATEGORIES, FULL_ADDRESS } from "../config/brand";
import { ABOUT_STORY } from "../config/site";

export default function About() {
  const categories = CATEGORIES.filter((c) => c.slug !== "new-arrivals");

  return (
    <section className="container-page max-w-3xl py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "About Us" }]} />
      <h1 className="text-3xl font-semibold sm:text-4xl">About {BRAND.name}</h1>

      <div className="mt-6 space-y-4 text-sm leading-relaxed text-brown-light">
        <p>
          {BRAND.name} is a women's fashion store in Misrod, Bhopal. Our collection includes{" "}
          {categories.map((c) => c.name.toLowerCase()).join(", ")}.
        </p>
        <p>
          You can shop on this website, ask us about any product on WhatsApp, or visit the store at {FULL_ADDRESS}. If you
          would like help choosing an outfit, you can also book a store appointment.
        </p>
        {ABOUT_STORY?.map((para, i) => <p key={i}>{para}</p>)}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/products" className="btn-primary">Shop Now</Link>
        <Link to="/book-appointment" className="btn-outline">Book Appointment</Link>
        <Link to="/store" className="btn-outline">Store Location</Link>
      </div>
    </section>
  );
}