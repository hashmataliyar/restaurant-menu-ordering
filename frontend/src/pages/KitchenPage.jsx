import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api/client";
import { Empty, ErrorBox, Loading, StatusBadge, money } from "../components/ui";
const NEXT = { Pending: "Preparing", Preparing: "Ready", Ready: "Served" };
export default function KitchenPage() {
  const [orders, setOrders] = useState([]); const [sales, setSales] = useState(null);
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const load = useCallback(async () => {
    try { const [o, s] = await Promise.all([api.get("/orders/kitchen"), api.get("/orders/sales/today")]);
      setOrders(o.data.orders); setSales(s.data); setError(""); }
    catch (e) { setError(errorMessage(e)); } finally { setLoading(false); }
  }, []);
  // Extra challenge: kitchen dashboard refreshes automatically every 10 seconds.
  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t); }, [load]);
  async function advance(order) {
    try { await api.patch(`/orders/${order._id}/status`, { status: NEXT[order.status] }); load(); }
    catch (e) { setError(errorMessage(e)); }
  }
  if (loading) return <Loading text="Kitchen orders load ho rahe hain..." />;
  return <div><div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h1 className="text-2xl font-extrabold">Kitchen Dashboard</h1>
      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">● Auto-refresh: 10 seconds</span></div>
    <ErrorBox message={error} />
    {sales && <div className="mb-5 grid gap-4 sm:grid-cols-3">
      <div className="card"><p className="text-sm text-stone-500">Today's Orders (all)</p><p className="text-3xl font-extrabold">{sales.todayOrders}</p></div>
      <div className="card"><p className="text-sm text-stone-500">Served Orders</p><p className="text-3xl font-extrabold">{sales.servedOrders}</p></div>
      <div className="card"><p className="text-sm text-stone-500">Today's Sales (Served only)</p><p className="text-3xl font-extrabold text-brand">{money(sales.totalSales)}</p></div>
    </div>}
    {orders.length === 0 ? <Empty title="Koi active order nahi" text="Naya order aate hi yahan nazar aayega." /> :
    <div className="grid gap-4 md:grid-cols-2">{orders.map(o => <article key={o._id} className="card">
      <div className="flex items-start justify-between gap-2"><div><b className="text-lg">{o.orderNumber}</b>
        <p className="text-sm text-stone-500">{o.userId?.name || "Customer"} • Table {o.tableNumber} • {new Date(o.createdAt).toLocaleTimeString()}</p></div>
        <StatusBadge status={o.status} /></div>
      <ul className="my-3 grid gap-1">{o.items.map((i, idx) => <li key={idx} className="flex justify-between"><span><b>{i.quantity} ×</b> {i.name}</span><span>{money(i.price * i.quantity)}</span></li>)}</ul>
      <div className="flex items-center justify-between border-t pt-3"><b>Total {money(o.total)}</b>
        {NEXT[o.status] && <button className="btn" onClick={() => advance(o)}>Mark {NEXT[o.status]}</button>}</div>
    </article>)}</div>}
  </div>;
}
