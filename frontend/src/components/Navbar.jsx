import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
export default function Navbar() {
  const { user, logout } = useAuth(); const { count } = useCart();
  const [open, setOpen] = useState(false); const navigate = useNavigate();
  const link = ({ isActive }) => `rounded-lg px-3 py-2 font-semibold ${isActive ? "bg-white/20" : "hover:bg-white/10"}`;
  const doLogout = () => { logout(); setOpen(false); navigate("/login"); };
  return (
    <header className="sticky top-0 z-40 bg-brand text-white shadow">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-extrabold sm:text-xl">🍽️ Baithak Restaurant</Link>
        <button className="rounded-lg bg-white/15 px-3 py-2 font-bold md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/" className={link}>Menu</NavLink>
          <NavLink to="/cart" className={link}>Cart{count ? ` (${count})` : ""}</NavLink>
          {user?.role === "customer" && <NavLink to="/track" className={link}>Track Order</NavLink>}
          {user?.role === "staff" && <><NavLink to="/kitchen" className={link}>Kitchen</NavLink><NavLink to="/manage-menu" className={link}>Manage Menu</NavLink></>}
          {user ? <><span className="px-2 text-sm opacity-90">{user.name} ({user.role})</span>
            <button onClick={doLogout} className="rounded-lg bg-white px-3 py-2 font-bold text-brand">Logout</button></>
            : <><NavLink to="/login" className={link}>Login</NavLink><NavLink to="/signup" className={link}>Signup</NavLink></>}
        </nav>
      </div>
      {open && <nav className="grid gap-1 px-4 pb-4 md:hidden" onClick={() => setOpen(false)}>
        <NavLink to="/" className={link}>Menu</NavLink><NavLink to="/cart" className={link}>Cart{count ? ` (${count})` : ""}</NavLink>
        {user?.role === "customer" && <NavLink to="/track" className={link}>Track Order</NavLink>}
        {user?.role === "staff" && <><NavLink to="/kitchen" className={link}>Kitchen</NavLink><NavLink to="/manage-menu" className={link}>Manage Menu</NavLink></>}
        {user ? <button onClick={doLogout} className="rounded-lg bg-white px-3 py-2 text-left font-bold text-brand">Logout ({user.name})</button>
          : <><NavLink to="/login" className={link}>Login</NavLink><NavLink to="/signup" className={link}>Signup</NavLink></>}
      </nav>}
    </header>
  );
}
