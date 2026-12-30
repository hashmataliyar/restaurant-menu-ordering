import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api, { errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { ErrorBox } from "../components/ui";
function Shell({ title, children }) {
  return <div className="card mx-auto max-w-md"><h1 className="mb-5 text-2xl font-extrabold">{title}</h1>{children}</div>;
}
export function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" }); const [error, setError] = useState("");
  const [busy, setBusy] = useState(false); const { saveSession } = useAuth();
  const navigate = useNavigate(); const location = useLocation();
  async function submit(e) { e.preventDefault(); setError(""); setBusy(true);
    try { const { data } = await api.post("/auth/login", form); saveSession(data.token, data.user);
      navigate(location.state?.from || (data.user.role === "staff" ? "/kitchen" : "/")); }
    catch (err) { setError(errorMessage(err)); } finally { setBusy(false); } }
  return <Shell title="Login"><ErrorBox message={error} />
    <form onSubmit={submit} className="grid gap-3">
      <input className="input" type="email" required placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
      <input className="input" type="password" required placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
      <button className="btn" disabled={busy}>{busy ? "Login ho raha hai..." : "Login"}</button>
    </form>
    <p className="mt-4 text-center text-sm">Account nahi hai? <Link className="font-bold text-brand" to="/signup">Signup karein</Link></p></Shell>;
}
export function SignupPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const { saveSession } = useAuth(); const navigate = useNavigate();
  const set = k => e => setForm({ ...form, [k]: e.target.value });
  async function submit(e) { e.preventDefault(); setError("");
    if (form.password.length < 8) return setError("Password kam se kam 8 characters ka ho.");
    if (form.password !== form.confirmPassword) return setError("Passwords match nahi karte.");
    setBusy(true);
    try { const { data } = await api.post("/auth/signup", form); saveSession(data.token, data.user); navigate("/"); }
    catch (err) { setError(errorMessage(err)); } finally { setBusy(false); } }
  return <Shell title="Create Account"><ErrorBox message={error} />
    <form onSubmit={submit} className="grid gap-3">
      <input className="input" required placeholder="Full name" value={form.name} onChange={set("name")} />
      <input className="input" type="email" required placeholder="Email" value={form.email} onChange={set("email")} />
      <input className="input" type="password" required minLength="8" placeholder="Password (min 8 characters)" value={form.password} onChange={set("password")} />
      <input className="input" type="password" required placeholder="Confirm password" value={form.confirmPassword} onChange={set("confirmPassword")} />
      <button className="btn" disabled={busy}>{busy ? "Account ban raha hai..." : "Signup"}</button>
    </form>
    <p className="mt-4 text-center text-sm">Pehle se account hai? <Link className="font-bold text-brand" to="/login">Login karein</Link></p></Shell>;
}
