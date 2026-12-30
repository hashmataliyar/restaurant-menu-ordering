import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api/client";
import { Empty, ErrorBox, Loading, money } from "../components/ui";
const blank = { name: "", description: "", price: "", category: "", imageUrl: "", isAvailable: true };
export default function ManageMenuPage() {
  const [items, setItems] = useState([]); const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null); const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [notice, setNotice] = useState("");
  const load = useCallback(() => api.get("/menu").then(r => setItems(r.data.items))
    .catch(e => setError(errorMessage(e))).finally(() => setLoading(false)), []);
  useEffect(() => { load(); }, [load]);
  const set = k => e => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  async function submit(e) { e.preventDefault(); setError(""); setNotice("");
    if (!form.name.trim() || !form.category.trim()) return setError("Dish name aur category lazmi hain.");
    if (Number(form.price) < 0 || form.price === "") return setError("Sahi price likhein.");
    setBusy(true);
    try { const payload = { ...form, price: Number(form.price) };
      if (editing) { await api.put(`/menu/${editing}`, payload); setNotice("Dish update ho gayi ✅"); }
      else { await api.post("/menu", payload); setNotice("Nayi dish add ho gayi ✅"); }
      setForm(blank); setEditing(null); load(); }
    catch (err) { setError(errorMessage(err)); } finally { setBusy(false); } }
  async function upload(file) { if (!file) return; setError("");
    const data = new FormData(); data.append("image", file); setBusy(true);
    try { const r = await api.post("/menu/upload", data); setForm(f => ({ ...f, imageUrl: r.data.imageUrl })); setNotice("Image Cloudinary par upload ho gayi ✅"); }
    catch (err) { setError(errorMessage(err)); } finally { setBusy(false); } }
  async function removeDish(dish) {
    if (!window.confirm(`Kya aap waqai "${dish.name}" delete karna chahte hain?`)) return;
    try { await api.delete(`/menu/${dish._id}`); setNotice("Dish delete ho gayi."); load(); }
    catch (err) { setError(errorMessage(err)); } }
  if (loading) return <Loading text="Menu load ho raha hai..." />;
  return <div><h1 className="mb-4 text-2xl font-extrabold">Manage Menu</h1><ErrorBox message={error} />
    {notice && <div className="mb-4 rounded-lg bg-green-50 px-4 py-3 font-semibold text-green-700 ring-1 ring-green-200">{notice}</div>}
    <form onSubmit={submit} className="card mb-6 grid gap-3 sm:grid-cols-2">
      <h2 className="text-lg font-extrabold sm:col-span-2">{editing ? "Edit Dish" : "Add New Dish"}</h2>
      <input className="input" required placeholder="Dish name" value={form.name} onChange={set("name")} />
      <input className="input" required placeholder="Category (Burgers, Pizza...)" value={form.category} onChange={set("category")} />
      <input className="input" required type="number" min="0" step="1" placeholder="Price (Rs.)" value={form.price} onChange={set("price")} />
      <input className="input" placeholder="Image URL (https://...)" value={form.imageUrl} onChange={set("imageUrl")} />
      <textarea className="input sm:col-span-2" placeholder="Description" value={form.description} onChange={set("description")} />
      <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={form.isAvailable} onChange={set("isAvailable")} /> Available for ordering</label>
      <label className="text-sm font-semibold">Ya photo upload karein (Cloudinary):
        <input className="mt-1 block w-full text-sm" type="file" accept="image/*" onChange={e => upload(e.target.files[0])} /></label>
      {form.imageUrl && <img src={form.imageUrl} alt="Dish preview" className="h-32 w-full rounded-xl object-cover sm:col-span-2" />}
      <div className="flex gap-2 sm:col-span-2"><button className="btn" disabled={busy}>{busy ? "Save ho raha hai..." : editing ? "Update Dish" : "Add Dish"}</button>
        {editing && <button type="button" className="btn-ghost" onClick={() => { setEditing(null); setForm(blank); }}>Cancel</button>}</div>
    </form>
    {items.length === 0 ? <Empty title="Menu khaali hai" text="Upar form se pehli dish add karein." /> :
    <div className="grid gap-3">{items.map(dish => <div key={dish._id} className="card flex flex-wrap items-center gap-3 !p-3">
      {dish.imageUrl && <img src={dish.imageUrl} alt="" className="h-14 w-14 rounded-lg object-cover" />}
      <div className="min-w-40 flex-1"><b>{dish.name}</b><p className="text-sm text-stone-500">{dish.category} • {money(dish.price)} • {dish.isAvailable ? "Available" : "Unavailable"}</p></div>
      <button className="btn-ghost" onClick={() => { setEditing(dish._id); setForm({ ...dish, price: String(dish.price) }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
      <button className="rounded-lg bg-red-50 px-4 py-2 font-bold text-red-700 ring-1 ring-red-200" onClick={() => removeDish(dish)}>Delete</button>
    </div>)}</div>}
  </div>;
}
