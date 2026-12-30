import { useEffect, useMemo, useState } from "react";
import api, { errorMessage } from "../api/client";
import { useCart } from "../context/CartContext";
import { Empty, ErrorBox, Loading, money } from "../components/ui";
export default function MenuPage() {
  const [items, setItems] = useState([]); const [loading, setLoading] = useState(true);
  const [error, setError] = useState(""); const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All"); const [sort, setSort] = useState("name");
  const [added, setAdded] = useState(""); const { add } = useCart();
  useEffect(() => { api.get("/menu").then(r => setItems(r.data.items))
    .catch(e => setError(errorMessage(e, "Menu load nahi hua. Backend check karein."))).finally(() => setLoading(false)); }, []);
  const categories = ["All", ...new Set(items.map(i => i.category))];
  const visible = useMemo(() => items
    .filter(i => (category === "All" || i.category === category) &&
      (i.name + i.description).toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : a.name.localeCompare(b.name)),
    [items, search, category, sort]);
  const grouped = useMemo(() => visible.reduce((g, i) => ((g[i.category] ||= []).push(i), g), {}), [visible]);
  if (loading) return <Loading text="Menu load ho raha hai..." />;
  return <div>
    <section className="mb-6 rounded-3xl bg-gradient-to-r from-brand-dark to-brand p-6 text-white sm:p-8">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Good Food. Happy Moments.</h1>
      <p className="mt-2 opacity-90">Apni table se order karein, kitchen seedha status update karega. Payment counter par.</p>
    </section>
    <ErrorBox message={error} />
    <div className="mb-5 grid gap-3 sm:grid-cols-3">
      <input className="input" placeholder="🔍 Dish search karein" value={search} onChange={e => setSearch(e.target.value)} />
      <select className="input" value={category} onChange={e => setCategory(e.target.value)}>{categories.map(c => <option key={c}>{c}</option>)}</select>
      <select className="input" value={sort} onChange={e => setSort(e.target.value)}>
        <option value="name">Sort: Name</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option>
      </select>
    </div>
    {added && <div className="mb-4 rounded-lg bg-green-50 px-4 py-3 font-semibold text-green-700 ring-1 ring-green-200">✅ {added} cart mein add ho gaya</div>}
    {visible.length === 0 ? <Empty title="Koi dish nahi mili" text="Search ya category change karke dekhein." /> :
      Object.entries(grouped).map(([cat, dishes]) => <section key={cat} className="mb-8">
        <h2 className="mb-3 text-2xl font-extrabold">{cat}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {dishes.map(dish => <article key={dish._id} className="card overflow-hidden !p-0">
            <div className="relative h-44 bg-stone-200">
              {dish.imageUrl && <img src={dish.imageUrl} alt={dish.name} className="h-full w-full object-cover" loading="lazy" />}
              {!dish.isAvailable && <span className="absolute left-3 top-3 rounded-full bg-stone-900/85 px-3 py-1 text-xs font-bold text-white">Unavailable</span>}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-3"><h3 className="font-bold">{dish.name}</h3><span className="font-extrabold text-brand">{money(dish.price)}</span></div>
              <p className="mt-1 min-h-10 text-sm text-stone-500">{dish.description}</p>
              <button disabled={!dish.isAvailable} className="btn mt-3 w-full"
                onClick={() => { add(dish); setAdded(dish.name); setTimeout(() => setAdded(""), 2000); }}>
                {dish.isAvailable ? "Add to Cart" : "Unavailable"}</button>
            </div>
          </article>)}
        </div>
      </section>)}
  </div>;
}
