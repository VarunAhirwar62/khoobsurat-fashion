import { useLocation } from "react-router-dom";
import Seo from "./Seo";

const PRIVATE = {
  "/cart": "Your Cart",
  "/checkout": "Checkout",
  "/order-success": "Order Placed",
  "/account": "My Account",
  "/wishlist": "Wishlist",
  "/login": "Log In",
  "/register": "Create Account",
  "/forgot-password": "Forgot Password",
  "/reset-password": "Reset Password",
};

const PUBLIC = {
  "/": {},
  "/about": { title: "About Us", description: "About Khoobsurat Fashion, a women's fashion store in Misrod, Bhopal." },
  "/book-appointment": { title: "Book a Store Appointment", description: "Book a store appointment at Khoobsurat Fashion, Misrod, Bhopal. Tell us what you are looking for and your preferred date." },
  "/store": { title: "Visit Our Store in Misrod, Bhopal", description: "Find Khoobsurat Fashion on Narmadapuram Road, behind Niramay Hospital, Misrod, Bhopal. Directions and contact details." },
  "/contact": { title: "Contact Us", description: "Call, WhatsApp or visit Khoobsurat Fashion in Misrod, Bhopal." },
  "/terms": { title: "Terms & Conditions" },
  "/privacy": { title: "Privacy Policy" },
  "/refund-policy": { title: "Refund & Exchange Policy" },
  "/shipping-policy": { title: "Shipping Policy" },
};

export default function RouteSeo() {
  const { pathname } = useLocation();
  const p = pathname.replace(/\/+$/, "") || "/";

  // Product, category aur listing pages apna Seo khud set karte hain
  if (p === "/products" || p.startsWith("/product/") || p.startsWith("/category/")) return null;
  if (p.startsWith("/admin")) return <Seo title="Admin" noindex />;
  if (PRIVATE[p]) return <Seo title={PRIVATE[p]} noindex />;
  if (PUBLIC[p]) return <Seo {...PUBLIC[p]} />;
  return null; // 404 page apna noindex khud lagata hai
}