import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { Empty, ErrorBox, money } from "../components/ui";
export default function CartPage() {
  const { items, setQty, remove, clear, subtotal } = useCart();
  const { user } = useAuth(); const navigate = useNavigate();
  const [tableNumber, setTableNumber] = useState(""); const [placing, setPlacing] = useState(false);
  const [error, setError] = useState(""); const [success, setSuccess] = useState(null);
  async function placeOrder() {
    setError("");
    const table = Number(tableNumber);
    if (!Number.isInteger(table) || table < 1 || table > 50) return setError("Table number 1 se 50 ke darmiyan likhein.");
    if (!user) return navigate("/login", { state: { from: "/cart" } });
    setPlacing(true);
    try {
      const { data } = await api.post("/orders", { tableNumber: table,
        items: items.map(i => ({ menuItemId: i.menuItemId, quantity: i.quantity })) });
      clear(); setSuccess(data.order);
    } catch (e) { setError(errorMessage(e)); } finally { setPlacing(false); }
  }
  if (success) return <div className="card mx-auto max-w-lg text-center">
    <p className="text-5xl">✅</p><h1 className="mt-2 text-2xl font-extrabold">Order mil gaya!</h1>
    <p className="mt-2">Order Number: <b>{success.orderNumber}</b></p>
    <p>Table {success.tableNumber} • Total <b>{money(success.total)}</b> (counter par pay karein)</p>
    <Link to="/track" className="btn mt-5">Order Track Karein</Link></div>;
  if (items.length === 0) return <Empty title="Cart khaali hai" text="Menu se kuch tasty add karein." />;
  return <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
    <section className="card"><h1 className="mb-4 text-2xl font-extrabold">Your Cart</h1><ErrorBox message={error} />
      {items.map(i => <div key={i.menuItemId} className="flex items-center gap-3 border-b py-3 last:border-0">
        {i.imageUrl && <img src={i.imageUrl} alt="" className="h-14 w-14 rounded-lg object-cover" />}
        <div className="min-w-0 flex-1"><p className="truncate font-bold">{i.name}</p><p className="text-sm text-stone-500">{money(i.price)} each</p></div>
        <div className="flex items-center gap-2">
          <button className="btn-ghost !px-3" onClick={() => setQty(i.menuItemId, i.quantity - 1)}>−</button>
          <b className="w-6 text-center">{i.quantity}</b>
          <button className="btn-ghost !px-3" onClick={() => setQty(i.menuItemId, i.quantity + 1)}>+</button>
        </div>
        <b className="w-24 text-right">{money(i.price * i.quantity)}</b>
        <button className="font-bold text-red-600" onClick={() => remove(i.menuItemId)}>Remove</button>
      </div>)}
    </section>
    <aside className="card h-fit"><h2 className="text-xl font-extrabold">Order Summary</h2>
      <div className="my-4 flex justify-between border-b pb-3"><span>Subtotal</span><b>{money(subtotal)}</b></div>
      <div className="mb-4 flex justify-between text-lg"><span>Total</span><b className="text-brand">{money(subtotal)}</b></div>
      <label className="mb-1 block font-semibold">Table Number</label>
      <input className="input" type="number" min="1" max="50" placeholder="Masalan 4" value={tableNumber} onChange={e => setTableNumber(e.target.value)} />
      <button className="btn mt-4 w-full" disabled={placing} onClick={placeOrder}>
        {placing ? "Order bhej rahe hain..." : user ? "Place Order" : "Login karke Order Karein"}</button>
      <p className="mt-3 text-sm text-stone-500">Final total server database prices se confirm karega. Payment counter par hai.</p>
    </aside>
  </div>;
}
