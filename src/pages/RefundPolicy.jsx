import { Link } from "react-router-dom";
import PolicyLayout from "../components/policy/PolicyLayout";
import { List, Pending, Section, days } from "../components/policy/PolicyParts";
import { BRAND } from "../config/brand";
import { POLICY } from "../config/policies";
import { formatPrice } from "../utils/pricing";

function Returns() {
  const r = POLICY.returns;

  if (r.accepted === null) {
    return <p>Our return and exchange rules are <Pending />.</p>;
  }
  if (r.accepted === false) {
    return (
      <p>
        We do not accept returns or exchanges because of change of mind, size or colour preference. If you receive a damaged,
        defective or wrong item, please see the next section.
      </p>
    );
  }

  const shippingText = {
    customer: "The courier charges for sending the item back are paid by the customer.",
    shop: "We pay the courier charges for sending the item back.",
    shop_if_our_error: "We pay the return courier charges if the item is wrong or damaged. In other cases the customer pays them.",
  }[r.returnShippingPaidBy];

  const remedyText = {
    exchange_only: "Approved requests are settled by exchange for another size or product. We do not give cash refunds for returns.",
    exchange_or_refund: (
      <>
        Approved requests are settled by exchange or by refund. Refunds are paid within{" "}
        {r.refundDays === null ? <Pending /> : days(r.refundDays)} after we receive and check the item. For UPI orders the
        refund goes back to the same account or UPI ID. For Cash on Delivery orders we refund by bank transfer or UPI to the
        details you give us.
      </>
    ),
  }[r.remedy];

  return (
    <List
      items={[
        <>You can request a return or exchange within {r.windowDays === null ? <Pending /> : days(r.windowDays)} of delivery.</>,
        <>The item must be {r.conditionText ?? <Pending />}.</>,
        ...(Array.isArray(r.nonReturnable) && r.nonReturnable.length
          ? [<>These items cannot be returned or exchanged: {r.nonReturnable.join("; ")}.</>]
          : []),
        r.exchangeCharge === null ? <>Exchange charge: <Pending /></> : r.exchangeCharge === 0 ? "There is no charge for an exchange." : `An exchange charge of ${formatPrice(r.exchangeCharge)} applies per exchange.`,
        shippingText ?? <>Return courier charges: <Pending /></>,
        remedyText ?? <>How approved requests are settled: <Pending /></>,
        "All requests are checked and approved after we receive and inspect the item.",
      ]}
    />
  );
}

export default function RefundPolicy() {
  const r = POLICY.returns;
  const c = POLICY.cancellation;

  return (
    <PolicyLayout title="Refund & Exchange Policy">
      <Section title="1. Returns and exchanges">
        <Returns />
      </Section>

      <Section title="2. Damaged, defective or wrong item">
        <p>
          If your parcel arrives damaged, or you receive a defective or wrong item, please contact us within{" "}
          {r.damagedClaimDays === null ? <Pending /> : days(r.damagedClaimDays)} of delivery. Send your order number and clear
          photos of the item and the packaging.
          {r.unboxingVideo === true && " Please record a video while opening the parcel and keep it until your order is settled; we may ask to see it for claims about missing, damaged or wrong items."}
        </p>
        {r.unboxingVideo === null && <p>Unboxing video requirement: <Pending /></p>}
        <p>
          If the claim is valid, we will replace the item or, where a replacement is not possible, refund you for it. We will
          bear the return courier charges in these cases.
        </p>
      </Section>

      <Section title="3. Cancelling an order">
        {c.beforeDispatch === null && <p>Cancellation rules: <Pending /></p>}
        {c.beforeDispatch === true && (
          <p>
            You can cancel an order before it is dispatched. Contact us with your order number as soon as possible. If you have
            already paid for a cancelled order, we will return the amount to you.
          </p>
        )}
        {c.beforeDispatch === false && (
          <p>Orders cannot be cancelled by the customer once placed. If there is a problem, please contact us.</p>
        )}
        <p>Once an order has been dispatched, it can only be handled under the return rules above.</p>
      </Section>

      <Section title="4. How to make a request">
        <List
          items={[
            <>
              Call or WhatsApp us on <a href={BRAND.telLink} className="text-gold underline">{BRAND.phoneDisplay}</a>, with your
              order number (shown in <Link to="/account" className="text-gold underline">My Account</Link> and on your order
              confirmation).
            </>,
            "Tell us what is wrong and send photos if the item is damaged, defective or wrong.",
            "We will reply with the next steps and, if a return is approved, how to send the item back.",
          ]}
        />
      </Section>

      <Section title="5. Orders paid by UPI">
        <p>
          If a UPI payment was received for an order that is then cancelled, the amount will be returned to the same UPI
          account. If a UPI payment is not received or cannot be verified, the order may be cancelled and any amount you actually
          paid will be returned.
        </p>
      </Section>
    </PolicyLayout>
  );
}