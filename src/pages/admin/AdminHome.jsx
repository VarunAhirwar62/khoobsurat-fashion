import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AdminHome() {
  const { user } = useAuth();
  return (
    <section className="container-page py-16 text-center">
      <h1 className="text-3xl font-semibold sm:text-4xl">Admin Area</h1>
      <p className="mt-2 text-brown-light">Signed in as {user.email} (admin). The dashboard arrives in an upcoming step.</p>
      <Link to="/account" className="btn-outline mt-6">Back to My Account</Link>
    </section>
  );
}