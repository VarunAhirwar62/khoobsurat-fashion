import { useState } from "react";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import BookingForm from "../components/booking/BookingForm";
import BookingSuccess from "../components/booking/BookingSuccess";
import StoreInfo from "../components/store/StoreInfo";

export default function BookAppointment() {
  const [result, setResult] = useState(null);

  return (
    <section className="container-page py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Book Appointment" }]} />
      <h1 className="text-3xl font-semibold sm:text-4xl">Book a Store Appointment</h1>
      <p className="mt-2 max-w-2xl text-sm text-brown-light">
        Tell us when you would like to visit and what you are looking for. We will have options ready for you
        at our Misrod store.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        {result ? (
          <BookingSuccess data={result} onReset={() => setResult(null)} />
        ) : (
          <BookingForm onSuccess={setResult} />
        )}
        <aside className="h-fit lg:sticky lg:top-28">
          <StoreInfo />
        </aside>
      </div>
    </section>
  );
}