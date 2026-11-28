import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useOrders } from "../hooks/useOrders";
import OrderCard from "../components/account/OrderCard";
import ProfileForm from "../components/account/ProfileForm";

export default function Account() {
  const { user, profile, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("orders");
  const { orders, loading, error } = useOrders(user.id);

  const firstName = (profile?.full_name || user.email || "").split(" ")[0];

  const handleSignOut = async () => {
    await signOut();
    navigate("/", { replace: true });
  };

  const tabClass = (name) =>
    `border-b-2 px-4 py-2 text-sm font-medium transition ${
      tab === name ? "border-gold text-brown" : "border-transparent text-brown-light hover:text-brown"
    }`;

  return (
    <section className="container-page py-8 sm:py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Hello, {firstName}</h1>
          <p className="mt-1 text-sm text-brown-light">{user.email}</p>
        </div>
        <div className="flex gap-3">
          {isAdmin && <Link to="/admin" className="btn-gold px-4 py-2">Admin</Link>}
          <button type="button" onClick={handleSignOut} className="btn-outline px-4 py-2">Log Out</button>
        </div>
      </div>

      <div role="tablist" className="mt-8 flex border-b border-beige">
        <button role="tab" aria-selected={tab === "orders"} onClick={() => setTab("orders")} className={tabClass("orders")}>My Orders</button>
        <button role="tab" aria-selected={tab === "profile"} onClick={() => setTab("profile")} className={tabClass("profile")}>Profile</button>
      </div>

      <div className="mt-6">
        {tab === "profile" ? (
          <ProfileForm />
        ) : loading ? (
          <div className="space-y-4" aria-busy="true">
            {[0, 1].map((i) => <div key={i} className="h-40 animate-pulse rounded-xl bg-beige" />)}
          </div>
        ) : error ? (
          <p role="alert" className="rounded-lg bg-white p-6 text-sm text-red-700">{error}</p>
        ) : orders.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center">
            <p className="text-brown-light">You have not placed any orders yet.</p>
            <Link to="/products" className="btn-primary mt-5">Start Shopping</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => <OrderCard key={o.id} order={o} />)}
          </div>
        )}
      </div>
    </section>
  );
}