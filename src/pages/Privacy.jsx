import { Link } from "react-router-dom";
import PolicyLayout from "../components/policy/PolicyLayout";
import { List, Section } from "../components/policy/PolicyParts";
import { BRAND } from "../config/brand";

const link = "text-gold underline";

export default function Privacy() {
  return (
    <PolicyLayout title="Privacy Policy">
      <Section title="1. Who we are">
        <p>
          {BRAND.name} runs this website. This page explains what personal information we collect, why, and what we do with it.
          Please also read our <Link to="/terms" className={link}>Terms & Conditions</Link>.
        </p>
      </Section>

      <Section title="2. What we collect">
        <List
          items={[
            "Account: your name, email address, mobile number (optional) and password. Your password is handled by our login service in protected form; we cannot read it.",
            "Orders: your name, email, mobile number, delivery address, order notes, the items you order, the payment method, and for UPI payments the reference number you submit.",
            "Appointment requests: your name, mobile number, preferred date, what you are looking for, and the category you choose.",
            "Reviews: your rating, comment and photos, and your name shown as first name and last initial. Reviews are shown publicly on the product page after we approve them. Photos you upload are stored on our storage service.",
            "Cart and wishlist: saved in your browser on your device. If you are logged in, your cart is also saved to your account so you can see it on another device.",
            "Technical data: your browser keeps a login session and your cart in its storage so the website works. We do not use advertising or analytics trackers at present. If that changes, we will update this page.",
          ]}
        />
      </Section>

      <Section title="3. Why we use it">
        <List
          items={[
            "to take, confirm, pack, deliver and support your orders, including calling or messaging you about them;",
            "to verify UPI payments and keep accounting records;",
            "to manage your account and your appointments;",
            "to prevent fraud and misuse, and to keep the website secure;",
            "to follow the law when required.",
          ]}
        />
      </Section>

      <Section title="4. Who we share it with">
        <p>We do not sell your personal information. We share it only as needed:</p>
        <List
          items={[
            "Service providers that run the website for us: our database and login service (Supabase) and our website host (Netlify).",
            "Delivery partners or couriers: your name, address and mobile number, so they can deliver your order.",
            "Authorities, if the law requires it.",
          ]}
        />
        <p>
          Some pages load content from other companies: fonts from Google Fonts and the map on the Store and Contact pages from
          Google Maps. When you use these, those companies may receive technical information such as your IP address. Links to
          WhatsApp take you out of our website to WhatsApp, which has its own privacy policy.
        </p>
      </Section>

      <Section title="5. Payments">
        <p>
          We never see your UPI PIN, card number or bank login. For UPI, you pay from your own payment app to our UPI ID.
          Only the amount received and the reference number you give us are visible to us.
        </p>
      </Section>

      <Section title="6. How long we keep it">
        <p>
          We keep order and payment records for as long as needed for accounting, legal and customer-support purposes. Account
          and appointment details are kept while your account is active or while we need them for the purpose above.
        </p>
      </Section>

      <Section title="7. Your choices">
        <List
          items={[
            "You can see your orders and edit your name and mobile number in My Account.",
            "To correct other details, or to ask us to delete your account or personal information, contact us using the details below. We may need to keep some order records where the law or accounting requires it.",
            "You can clear your browser storage at any time. This logs you out and removes the cart and wishlist saved in that browser.",
          ]}
        />
      </Section>

      <Section title="8. Security">
        <p>
          We use reasonable safeguards, including encrypted connections (HTTPS) and access controls so that customers can see
          only their own orders and only authorised staff can manage orders. No method of storing or sending data is completely
          secure, so we cannot guarantee absolute security.
        </p>
      </Section>

      <Section title="9. Children">
        <p>This website is meant for adults. Children should use it only with the guidance of a parent or guardian.</p>
      </Section>

      <Section title="10. Changes">
        <p>We may update this policy. The latest version, with its date, will always be on this page.</p>
      </Section>
    </PolicyLayout>
  );
}