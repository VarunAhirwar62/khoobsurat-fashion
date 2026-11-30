import PolicyLayout from "../components/policy/PolicyLayout";
import { Pending, Section, List } from "../components/policy/PolicyParts";
import { POLICY } from "../config/policies";
import { useShopSettings } from "../hooks/useShopSettings";
import { formatPrice } from "../utils/pricing";

function ShippingCharges() {
  const { settings, loading } = useShopSettings();
  if (loading) return <p>Loading current charges...</p>;
  if (!settings) return <p>Shipping charges, if any, are shown at checkout before you place the order.</p>;

  const flat = settings.flatShippingCharge;
  const free = settings.freeShippingAbove;
  return (
    <p>
      {flat === 0
        ? "Shipping is free on all orders."
        : `The shipping charge is ${formatPrice(flat)} per order.${free != null ? ` Orders of ${formatPrice(free)} or more ship free.` : ""}`}{" "}
      The exact amount is always shown at checkout before you place your order.
    </p>
  );
}

export default function ShippingPolicy() {
  const s = POLICY.shipping;
  return (
    <PolicyLayout title="Shipping Policy">
      <Section title="1. Where we deliver">
        <p>We deliver {s.areas ?? <Pending />}.</p>
      </Section>

      <Section title="2. Shipping charges">
        <ShippingCharges />
      </Section>

      <Section title="3. Processing and delivery time">
        <List
          items={[
            <>Orders are usually dispatched within {s.dispatchDays ?? <Pending />} working days after we confirm them.</>,
            <>After dispatch, delivery usually takes {s.deliveryDays ?? <Pending />} working days.</>,
            "These are estimates, not guarantees. Delivery can take longer because of weather, holidays, strikes or courier delays.",
            ...(s.courier ? [`Delivery is handled by: ${s.courier}.`] : []),
          ]}
        />
      </Section>

      <Section title="4. Order confirmation">
        <p>
          We may call or message you to confirm your order and address. For UPI orders, dispatch happens after we verify your
          payment. Please keep your phone reachable after placing the order.
        </p>
      </Section>

      <Section title="5. Cash on Delivery">
        <p>
          For COD orders, please keep the exact order total ready. If the order cannot be delivered because you are not
          reachable or refuse it without a valid reason, we may not attempt delivery again.
        </p>
      </Section>

      <Section title="6. Wrong or incomplete address">
        <p>
          Please check your address and pincode before ordering. If the courier cannot find you because of wrong or incomplete
          details, delivery may be delayed or returned. Contact us as soon as possible if you need to correct an address.
        </p>
      </Section>

      <Section title="7. Damaged or wrong parcel">
        <p>
          Please check your parcel when you receive it. If it arrives damaged, or you receive a wrong item, follow the steps in
          our Refund & Exchange Policy.
        </p>
      </Section>
    </PolicyLayout>
  );
}