import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api/client";
import { Empty, ErrorBox, Loading, StatusBadge, money } from "../components/ui";
const STEPS = ["Pending", "Preparing", "Ready", "Served"];
export default function TrackPage() {
  const [orders, setOrders] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const load = useCallback(() => api.get("/orders/my").then(r => { setOrders(r.data.orders); setError(""); })
    .catch(e => setError(errorMessage(e))).finally(() => setLoading(false)), []);
  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t); }, [load]);
  if (loading) return <Loading text="Orders load ho rahe hain..." />;
  return <div><h1 className="mb-4 text-2xl font-extrabold">Track Your Orders</h1><ErrorBox message={error} />
    {orders.length === 0 ? <Empty title="Abhi koi order nahi" text="Menu se order karein, status yahan nazar aayega." /> :
    <div className="grid gap-4">{orders.map(o => <article key={o._id} className="card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><b>{o.orderNumber}</b><span className="text-stone-500"> • Table {o.tableNumber} • {new Date(o.createdAt).toLocaleString()}</span></div>
        <StatusBadge status={o.status} /></div>
      <div className="my-4 flex items-center">{STEPS.map((s, idx) => <div key={s} className="flex flex-1 items-center last:flex-none">
        <div className="text-center"><div className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full font-bold ${idx <= STEPS.indexOf(o.status) ? "bg-brand text-white" : "bg-stone-200"}`}>{idx + 1}</div>
        <p className="mt-1 hidden text-xs font-semibold sm:block">{s}</p></div>
        {idx < STEPS.length - 1 && <div className={`mx-1 h-1 flex-1 rounded ${idx < STEPS.indexOf(o.status) ? "bg-brand" : "bg-stone-200"}`} />}</div>)}</div>
      <ul className="text-sm text-stone-600">{o.items.map((i, idx) => <li key={idx}>{i.quantity} × {i.name} — {money(i.price * i.quantity)}</li>)}</ul>
      <p className="mt-2 text-right font-extrabold">Total: {money(o.total)}</p>
    </article>)}</div>}
  </div>;
}
