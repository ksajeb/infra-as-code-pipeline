import { useLocation } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../utils/format.js';

export default function MobileCartBar() {
  const { count, itemTotal, restaurant, setOpen } = useCart();
  const { pathname } = useLocation();
  if (!count || pathname.startsWith('/checkout') || pathname.startsWith('/admin')) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 p-3 md:hidden">
      <button onClick={() => setOpen(true)} className="flex w-full items-center justify-between rounded-2xl bg-brand px-5 py-3.5 text-white shadow-xl">
        <span className="text-left">
          <span className="block text-sm font-extrabold">{count} item{count > 1 ? 's' : ''} · {money(itemTotal)}</span>
          <span className="block max-w-[60vw] truncate text-xs opacity-90">from {restaurant?.name}</span>
        </span>
        <span className="flex items-center gap-2 font-extrabold">View cart <ShoppingBag size={18} /></span>
      </button>
    </div>
  );
}
