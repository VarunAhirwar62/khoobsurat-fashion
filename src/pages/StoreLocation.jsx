import { Link } from "react-router-dom";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import StoreInfo from "../components/store/StoreInfo";
import StoreMap from "../components/store/StoreMap";

export default function StoreLocation() {
  return (
    <section className="container-page py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Store Location" }]} />
      <h1 className="text-3xl font-semibold sm:text-4xl">Visit Our Store</h1>
      <p className="mt-2 max-w-2xl text-sm text-brown-light">
        Come and explore our collection in person. We are on Narmadapuram Road in Misrod, Bhopal.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[360px_1fr]">
        <StoreInfo />
        <StoreMap />
      </div>

      <div className="mt-10 rounded-xl bg-beige p-6 text-center">
        <p className="font-heading text-xl">Planning a visit?</p>
        <p className="mt-1 text-sm text-brown-light">Book an appointment and we will keep options ready for you.</p>
        <Link to="/book-appointment" className="btn-primary mt-4">Book Appointment</Link>
      </div>
    </section>
  );
}