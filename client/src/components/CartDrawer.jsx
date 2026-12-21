import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { money, previewBill } from '../utils/format.js';
import VegMark from './VegMark.jsx';
import AddControl from './AddControl.jsx';

export default function CartDrawer() {
  const { open, setOpen, lines, restaurant, itemTotal, add, remove } = useCart();
  const navigate = useNavigate();
  const bill = previewBill(itemTotal);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          <motion.aside
            role="dialog" aria-modal="true" aria-label="Your cart"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-extrabold">Your cart</h2>
                {restaurant && <p className="text-sm text-gray-500">from {restaurant.name}</p>}
              </div>
              <button aria-label="Close cart" onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-gray-100"><X /></button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                <ShoppingBag size={48} className="text-gray-300" />
                <p className="text-lg font-bold">Your cart is empty</p>
                <p className="text-sm text-gray-500">Add dishes from a restaurant to get started.</p>
                <Link to="/" onClick={() => setOpen(false)} className="btn-primary mt-2">Browse restaurants</Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-4 overflow-y-auto p-5">
                  {lines.map(({ item, qty }) => (
                    <li key={item._id} className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-2">
                        <span className="mt-1"><VegMark isVeg={item.isVeg} /></span>
                        <div className="min-w-0"><p className="truncate font-semibold">{item.name}</p><p className="text-sm text-gray-500">{money(item.price)}</p></div>
                      </div>
                      <div className="flex items-center gap-3">
                        <AddControl qty={qty} onAdd={() => add(restaurant, item)} onRemove={() => remove(item._id)} />
                        <span className="w-16 text-right font-bold">{money(item.price * qty)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="space-y-2 border-t border-gray-100 p-5 text-sm">
                  <Row l="Item total" v={money(bill.itemTotal)} />
                  <Row l="Delivery fee" v={bill.deliveryFee ? money(bill.deliveryFee) : 'FREE'} />
                  <Row l="GST (5%)" v={money(bill.gst)} />
                  <div className="flex justify-between border-t border-dashed border-gray-200 pt-2 text-base font-extrabold"><span>To pay</span><span>{money(bill.total)}</span></div>
                  <p className="text-xs text-gray-400">Apply coupons at checkout.</p>
                  <button className="btn-primary w-full py-3" onClick={() => { setOpen(false); navigate('/checkout'); }}>Proceed to checkout</button>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
const Row = ({ l, v }) => <div className="flex justify-between text-gray-600"><span>{l}</span><span className={v === 'FREE' ? 'font-bold text-green-600' : ''}>{v}</span></div>;
