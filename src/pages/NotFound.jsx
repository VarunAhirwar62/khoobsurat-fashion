import { Link } from "react-router-dom";
import Seo from "../components/Seo";

export default function NotFound() {
  return (
    <section className="container-page py-24 text-center">
      <Seo title="Page not found" noindex />
      <h1 className="text-5xl font-bold">404</h1>
      <p className="mt-3">This page could not be found.</p>
      <Link to="/" className="btn-primary mt-6">Back to Home</Link>
    </section>
  );
}