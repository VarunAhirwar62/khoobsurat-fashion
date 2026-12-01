import { Link } from "react-router-dom";
import PolicyLayout from "../components/policy/PolicyLayout";
import { List, Section } from "../components/policy/PolicyParts";
import { BRAND, FULL_ADDRESS } from "../config/brand";
import { POLICY } from "../config/policies";

const link = "text-gold underline";

export default function Terms() {
  return (
    <PolicyLayout title="Terms & Conditions">
      <Section title="1. About these terms">
        <p>
          This website is operated by {BRAND.name}, {FULL_ADDRESS}. By browsing the website, creating an account, booking an
          appointment or placing an order, you agree to these Terms & Conditions, our{" "}
          <Link to="/privacy" className={link}>Privacy Policy</Link>,{" "}
          <Link to="/refund-policy" className={link}>Refund & Exchange Policy</Link> and{" "}
          <Link to="/shipping-policy" className={link}>Shipping Policy</Link>. If you do not agree, please do not use the website.
        </p>
      </Section>

      <Section title="2. Products and prices">
        <List
          items={[
            "All prices are in Indian Rupees (INR). The price shown when you place the order is the price you pay for that order.",
            "Colours may look slightly different on your screen than in real life. Product photos and descriptions are given in good faith.",
            "Some items are shown as \"Price on enquiry\". These cannot be ordered online; please contact us to know the price and availability.",
            "We may change prices, products and stock at any time. If a price or product detail is shown wrongly by mistake, we may cancel the affected order and tell you.",
          ]}
        />
      </Section>

      <Section title="3. Placing an order">
        <List
          items={[
            "When you place an order, you receive an order number. This is a request to buy. The order is confirmed when we confirm it to you (for example by phone, WhatsApp or the order status in your account).",
            "We may decline or cancel an order, for example if an item is out of stock, the price was shown wrongly, the delivery address is not serviceable, or we cannot reach you to confirm. If you have already paid for a cancelled order, the amount will be returned to you.",
            "You must give correct name, mobile number and delivery address. We are not responsible for delay or non-delivery caused by wrong details.",
            "Quantity per item may be limited to keep stock available for all customers.",
          ]}
        />
      </Section>

      <Section title="4. Payments">
        <List
          items={[
            "Cash on Delivery (COD): you pay the order total in cash when the order is delivered.",
            "UPI: you pay the order total to the UPI ID shown after you place the order, using the QR code or any UPI app, and submit the UPI reference (UTR) number. Your order is confirmed only after we receive and verify the payment in our bank account. Please pay the exact amount shown.",
            "Entering a reference number or sharing a screenshot does not by itself confirm payment. If we cannot find the payment, we will contact you and may cancel the order.",
            "We do not collect or store your card, bank or UPI PIN details on this website. Other online payment methods may be added later and will be explained here.",
          ]}
        />
      </Section>

      <Section title="5. Shipping, returns and refunds">
        <p>
          Delivery details are in our <Link to="/shipping-policy" className={link}>Shipping Policy</Link>. Returns, exchanges,
          cancellations and refunds are explained in our <Link to="/refund-policy" className={link}>Refund & Exchange Policy</Link>.
        </p>
      </Section>

      <Section title="6. Your account">
        <List
          items={[
            "You are responsible for keeping your password safe and for activity under your account. Tell us immediately if you think someone else has used it.",
            "Please give true information. We may suspend or close an account that is used to cheat, abuse or harm the website, other customers or us.",
          ]}
        />
      </Section>

      <Section title="7. Store appointments">
        <p>
          An appointment request on this website is only a request. It is not confirmed until we confirm the date with you on
          WhatsApp or by phone. We may ask to change the date or time. There is no charge for requesting an appointment.
        </p>
      </Section>
            <Section title="8. Customer reviews and photos">
        <List
          items={[
            "You can review a product after your order for it has been delivered. Please write only about your own experience and upload only your own photos of the product.",
            "Do not post anything abusive, false, unlawful or private (such as phone numbers, addresses or photos of other people, especially children).",
            "Your review is shown publicly with your first name and last initial, after we approve it. By posting it, you allow us to display it on this website.",
            "We may hide or remove reviews that break these rules. We do not remove a review only because it is critical.",
          ]}
        />
      </Section>

      <Section title="9. Acceptable use">
        <p>You agree not to:</p>
        <List
          items={[
            "use the website for anything unlawful, or to place false or fraudulent orders or bookings;",
            "try to break, overload or get unauthorised access to the website or its data;",
            "copy the website's content in bulk with automated tools without our written permission.",
          ]}
        />
      </Section>

      <Section title="10. Our content">
        <p>
          The name, logo, photographs, text and design of this website belong to {BRAND.name} or are used with permission. You
          may not copy or reuse them without our written permission.
        </p>
      </Section>

      <Section title="11. Our responsibility">
        <p>
          We take care to keep the website accurate and available, but it may sometimes be unavailable or contain mistakes. To
          the extent allowed by law, we are not responsible for indirect losses arising from the use of the website, or for
          delays and failures caused by events beyond our control (such as courier delays, network failures or natural events).
          Nothing in these terms limits your rights under Indian consumer law.
        </p>
      </Section>

      <Section title="12. Governing law">
        <p>
          These terms are governed by the laws of India. Any dispute will be subject to the courts at {POLICY.jurisdiction}.
        </p>
      </Section>

      <Section title="13. Changes to these terms">
        <p>
          We may update these terms from time to time. The updated version will be shown on this page with the date. Orders
          already placed are governed by the terms that applied when you placed them.
        </p>
      </Section>
    </PolicyLayout>
  );
}