import { createContext, useContext, useEffect, useMemo, useState } from "react";
const CartContext = createContext(null);
// Cart survives page refresh through localStorage. Prices shown here are display only;
// the backend always recalculates the real total from database prices.
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => { try { return JSON.parse(localStorage.getItem("cart")) || []; } catch { return []; } });
  useEffect(() => { localStorage.setItem("cart", JSON.stringify(items)); }, [items]);
  const add = dish => { if (!dish.isAvailable) return;
    setItems(prev => { const found = prev.find(i => i.menuItemId === dish._id);
      return found ? prev.map(i => i.menuItemId === dish._id ? { ...i, quantity: Math.min(50, i.quantity + 1) } : i)
        : [...prev, { menuItemId: dish._id, name: dish.name, price: dish.price, imageUrl: dish.imageUrl, quantity: 1 }]; }); };
  const setQty = (id, qty) => setItems(prev => qty < 1 ? prev.filter(i => i.menuItemId !== id)
    : prev.map(i => i.menuItemId === id ? { ...i, quantity: Math.min(50, qty) } : i));
  const remove = id => setItems(prev => prev.filter(i => i.menuItemId !== id));
  const clear = () => setItems([]);
  const subtotal = useMemo(() => items.reduce((s, i) => s + i.price * i.quantity, 0), [items]);
  const count = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items]);
  return <CartContext.Provider value={{ items, add, setQty, remove, clear, subtotal, count }}>{children}</CartContext.Provider>;
}
export const useCart = () => useContext(CartContext);
