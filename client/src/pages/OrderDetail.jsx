import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, PartyPopper } from 'lucide-react';
import api, { errMsg } from '../api/client.js';
import { formatDate, money } from '../utils/format.js';
import OrderTracker from '../components/OrderTracker.jsx';
import VegMark from '../components/VegMark.jsx';
import { Skeleton } from '../components/Skeletons.jsx';

const MESSAGE = {
  placed: 'Waiting for the restaurant to confirm your order.',
  preparing: 'The kitchen is preparing your food.',
  out_for_delivery: 'Your delivery partner is on the way.',
  delivered: 'Delivered. Enjoy your meal!',
  cancelled: 'This order was cancelled.',
};

export default function OrderDetail() {
  const { id } = useParams();
  const justPlaced = useLocation().state?.placed;
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const statusRef = useRef('');

  useEffect(() => {
    let alive = true;
    const load = () => api.get(`/orders/${id}`).then((r) => { if (alive) { statusRef.current = r.data.status; setOrder(r.data); } }).catch((e) => alive && setError(errMsg(e)));
    load();
    const timer = setInterval(() => { if (!['delivered', 'cancelled'].includes(statusRef.current)) load(); }, 8000); // live status polling
    return () => { alive = false; clearInterval(timer); };
  }, [id]);

  const cancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    try { const { data } = await api.put(`/orders/${id}/cancel`); statusRef.current = data.status; setOrder((o) => ({ ...o, ...data })); toast.success('Order cancelled'); }
    catch (e) { toast.error(errMsg(e)); }
  };

  if (error) return <p role="alert" className="card mx-auto max-w-3xl text-red-700">{error}</p>;
  if (!order) return <div className="mx-auto max-w-3xl space-y-4"><Skeleton className="h-44 w-full rounded-2xl" /><Skeleton className="h-64 w-full rounded-2xl" /></div>;

  const live = !['delivered', 'cancelled'].includes(order.status);
  const b = order.bill;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/orders" className="inline-flex items-center gap-1 text-sm font-bold text-gray-500 hover:text-brand"><ArrowLeft size={16} />All orders</Link>
      {justPlaced && <div className="flex items-center gap-3 rounded-2xl bg-green-50 p-4 font-bold text-green-700"><PartyPopper />Order placed successfully!</div>}

      <section className="card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold">{order.restaurant?.name}</h1>
            <p className="text-sm text-gray-500">Order #{order._id.slice(-6).toUpperCase()} · {formatDate(order.createdAt)}</p>
          </div>
          {live && <span className="flex items-center gap-2 text-sm font-bold text-green-600"><span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />Live</span>}
        </div>
        <p className="mb-6 mt-3 font-semibold">{MESSAGE[order.status]}</p>
        <OrderTracker status={order.status} history={order.statusHistory} />
        {order.status === 'placed' && <button onClick={cancel} className="btn-danger mt-6">Cancel order</button>}
      </section>

      <section className="card">
        <h2 className="mb-3 font-extrabold">Order summary</h2>
        <ul className="space-y-2 text-sm">
          {order.items.map((i, k) => (
            <li key={k} className="flex justify-between"><span className="flex items-center gap-2"><VegMark isVeg={i.isVeg} />{i.name} × {i.quantity}</span><span className="font-semibold">{money(i.price * i.quantity)}</span></li>
          ))}
        </ul>
        <div className="mt-4 space-y-1.5 border-t border-dashed border-gray-300 pt-3 text-sm text-gray-600">
          <Line l="Item total" v={money(b.itemTotal)} />
          {b.discount > 0 && <Line l={`Discount (${order.couponCode})`} v={`-${money(b.discount)}`} />}
          <Line l="Delivery fee" v={b.deliveryFee ? money(b.deliveryFee) : 'FREE'} />
          <Line l="GST" v={money(b.gst)} />
          <div className="flex justify-between pt-1 text-base font-extrabold text-ink"><span>Total</span><span>{money(b.total)}</span></div>
        </div>
      </section>

      <section className="card grid gap-4 text-sm sm:grid-cols-2">
        <div><h2 className="mb-1 font-extrabold">Delivering to</h2><p className="text-gray-600">{order.address.label}: {order.address.line1}{order.address.landmark ? `, ${order.address.landmark}` : ''}, {order.address.city} - {order.address.pincode}</p></div>
        <div><h2 className="mb-1 font-extrabold">Payment</h2><p className="text-gray-600">{order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Paid online (test)'} · <span className="font-bold capitalize">{order.paymentStatus}</span></p></div>
      </section>
    </div>
  );
}
const Line = ({ l, v }) => <div className="flex justify-between"><span>{l}</span><span>{v}</span></div>;
