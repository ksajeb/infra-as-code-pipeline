import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const EMPTY = { restaurant: null, lines: {} };
const load = () => {
  try { return JSON.parse(localStorage.getItem('foodie_cart')) || EMPTY; } catch { return EMPTY; }
};
const slimItem = (i) => ({ _id: i._id, name: i.name, price: i.price, isVeg: i.isVeg });
const slimRestaurant = (r) => ({ _id: r._id, name: r.name, image: r.image });

export function CartProvider({ children }) {
  const [cart, setCart] = useState(load);
  const [open, setOpen] = useState(false);

  useEffect(() => localStorage.setItem('foodie_cart', JSON.stringify(cart)), [cart]);

  const add = (restaurant, item) => {
    if (cart.restaurant && cart.restaurant._id !== restaurant._id) {
      const ok = window.confirm(`Your cart has items from ${cart.restaurant.name}. Clear it and add from ${restaurant.name}?`);
      if (!ok) return;
      setCart({ restaurant: slimRestaurant(restaurant), lines: { [item._id]: { item: slimItem(item), qty: 1 } } });
      return;
    }
    setCart((c) => ({
      restaurant: slimRestaurant(restaurant),
      lines: { ...c.lines, [item._id]: { item: slimItem(item), qty: (c.lines[item._id]?.qty || 0) + 1 } },
    }));
  };

  const remove = (id) =>
    setCart((c) => {
      const line = c.lines[id];
      if (!line) return c;
      const lines = { ...c.lines };
      if (line.qty <= 1) delete lines[id];
      else lines[id] = { ...line, qty: line.qty - 1 };
      return Object.keys(lines).length ? { ...c, lines } : EMPTY;
    });

  const lines = useMemo(() => Object.values(cart.lines), [cart]);
  const value = {
    restaurant: cart.restaurant,
    lines,
    count: lines.reduce((s, l) => s + l.qty, 0),
    itemTotal: lines.reduce((s, l) => s + l.qty * l.item.price, 0),
    qtyOf: (id) => cart.lines[id]?.qty || 0,
    add, remove, open, setOpen,
    clear: () => setCart(EMPTY),
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
