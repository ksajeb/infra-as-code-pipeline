import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Banknote, CheckCircle2, CreditCard, MapPin, Plus, ShoppingBag, Tag, X } from 'lucide-react';
import api, { errMsg } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { money, previewBill } from '../utils/format.js';
import AddressForm from '../components/AddressForm.jsx';
import VegMark from '../components/VegMark.jsx';

export default function Checkout() {
  const { user, setUser } = useAuth();
  const { restaurant, lines, itemTotal, clear } = useCart();
  const navigate = useNavigate();
  const addresses = user.addresses || [];

  const [addrId, setAddrId] = useState(addresses[0]?._id || '');
  const [adding, setAdding] = useState(false);
  const [savingAddr, setSavingAddr] = useState(false);
  const [payment, setPayment] = useState('COD');
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [offers, setOffers] = useState([]);
  const [placing, setPlacing] = useState(false);

  useEffect(() => { api.get('/coupons').then((r) => setOffers(r.data)).catch(() => {}); }, []);

  // keep the discount correct if the cart total changes
  useEffect(() => {
    if (!coupon) return;
    api.post('/coupons/validate', { code: coupon.code, itemTotal })
      .then((r) => setCoupon(r.data))
      .catch((e) => { setCoupon(null); toast.error(errMsg(e)); });
  }, [itemTotal]);

  if (lines.length === 0)
    return (
      <div className="card mx-auto max-w-md py-14 text-center">
        <ShoppingBag size={48} className="mx-auto text-gray-300" />
        <p className="mt-3 text-lg font-extrabold">Nothing to check out</p>
        <p className="text-sm text-gray-500">Your cart is empty.</p>
        <Link to="/" className="btn-primary mt-4">Browse restaurants</Link>
      </div>
    );

  const bill = previewBill(itemTotal, coupon?.discount || 0);

  const saveAddress = async (form) => {
    setSavingAddr(true);
    try {
      const { data } = await api.post('/auth/me/addresses', form);
      setUser({ ...user, addresses: data.addresses });
      setAddrId(data.addresses[data.addresses.length - 1]._id);
      setAdding(false);
      toast.success('Address saved');
    } catch (e) { toast.error(errMsg(e)); }
    setSavingAddr(false);
  };

  const applyCoupon = async (code) => {
    try {
      const { data } = await api.post('/coupons/validate', { code, itemTotal });
      setCoupon(data); setCouponInput('');
      toast.success(`${data.code} applied. You save ${money(data.discount)}`);
    } catch (e) { toast.error(errMsg(e)); }
  };

  const placeOrder = async () => {
    const addr = addresses.find((a) => a._id === addrId);
    if (!addr) return toast.error('Please select a delivery address');
    setPlacing(true);
    try {
      if (payment === 'MOCK') await new Promise((r) => setTimeout(r, 1500)); // simulated gateway
      const { data } = await api.post('/orders', {
        restaurantId: restaurant._id,
        items: lines.map((l) => ({ menuItemId: l.item._id, quantity: l.qty })),
        address: { label: addr.label, line1: addr.line1, landmark: addr.landmark, city: addr.city, pincode: addr.pincode },
        couponCode: coupon?.code,
        paymentMethod: payment,
      });
      clear();
      toast.success('Order placed!');
      navigate(`/orders/${data._id}`, { replace: true, state: { placed: true } });
    } catch (e) {
      toast.error(errMsg(e));
      setPlacing(false);
    }
  };

  const showForm = adding || addresses.length === 0;

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <section className="card">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold"><MapPin size={20} className="text-brand" />Delivery address</h2>
          {addresses.length > 0 && (
            <div role="radiogroup" aria-label="Saved addresses" className="grid gap-3 sm:grid-cols-2">
              {addresses.map((a) => (
                <button key={a._id} role="radio" aria-checked={addrId === a._id} onClick={() => setAddrId(a._id)} className={`rounded-2xl border-2 p-4 text-left transition ${addrId === a._id ? 'border-brand bg-brand-soft' : 'border-gray-200 hover:border-gray-300'}`}>
                  <p className="flex items-center justify-between font-extrabold">{a.label}{addrId === a._id && <CheckCircle2 size={18} className="text-brand" />}</p>
                  <p className="mt-1 text-sm text-gray-600">{a.line1}{a.landmark ? `, ${a.landmark}` : ''}</p>
                  <p className="text-sm text-gray-600">{a.city} - {a.pincode}</p>
                </button>
              ))}
            </div>
          )}
          {showForm ? (
            <div className={addresses.length ? 'mt-5 border-t border-gray-100 pt-5' : ''}>
              <AddressForm onSave={saveAddress} saving={savingAddr} onCancel={addresses.length ? () => setAdding(false) : undefined} />
            </div>
          ) : (
            <button onClick={() => setAdding(true)} className="btn-ghost mt-4"><Plus size={16} />Add new address</button>
          )}
        </section>

        <section className="card">
          <h2 className="mb-4 text-lg font-extrabold">Payment</h2>
          <div role="radiogroup" aria-label="Payment method" className="grid gap-3 sm:grid-cols-2">
            {[['COD', 'Cash on Delivery', 'Pay when your food arrives', Banknote], ['MOCK', 'Pay online (test mode)', 'Simulated card payment, no real charge', CreditCard]].map(([k, t, d, Icon]) => (
              <button key={k} role="radio" aria-checked={payment === k} onClick={() => setPayment(k)} className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition ${payment === k ? 'border-brand bg-brand-soft' : 'border-gray-200 hover:border-gray-300'}`}>
                <Icon className="mt-0.5 text-brand" /><span><span className="block font-extrabold">{t}</span><span className="text-sm text-gray-600">{d}</span></span>
              </button>
            ))}
          </div>
          {payment === 'MOCK' && (
            <div className="mt-4 grid gap-3 rounded-2xl bg-gray-50 p-4 sm:grid-cols-3">
              <input className="input sm:col-span-3" aria-label="Card number" defaultValue="4242 4242 4242 4242" />
              <input className="input" aria-label="Expiry" defaultValue="12/30" />
              <input className="input" aria-label="CVV" defaultValue="123" />
              <p className="self-center text-xs text-gray-500">Test card. Nothing is charged.</p>
            </div>
          )}
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <section className="card">
          <p className="text-sm text-gray-500">Ordering from</p>
          <h2 className="mb-4 text-lg font-extrabold">{restaurant.name}</h2>
          <ul className="space-y-2.5 text-sm">
            {lines.map(({ item, qty }) => (
              <li key={item._id} className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-2"><VegMark isVeg={item.isVeg} /><span className="truncate">{item.name} × {qty}</span></span>
                <span className="font-semibold">{money(item.price * qty)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h3 className="mb-3 flex items-center gap-2 font-extrabold"><Tag size={18} className="text-brand" />Coupon</h3>
          {coupon ? (
            <div className="flex items-center justify-between rounded-xl bg-green-50 p-3 text-sm text-green-700">
              <span><b>{coupon.code}</b> applied · you save {money(coupon.discount)}</span>
              <button aria-label="Remove coupon" onClick={() => setCoupon(null)}><X size={18} /></button>
            </div>
          ) : (
            <>
              <form onSubmit={(e) => { e.preventDefault(); couponInput && applyCoupon(couponInput); }} className="flex gap-2">
                <input className="input uppercase" aria-label="Coupon code" placeholder="Enter code" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} />
                <button className="btn-ghost">Apply</button>
              </form>
              <ul className="mt-3 space-y-2">
                {offers.map((o) => (
                  <li key={o._id} className="flex items-center justify-between gap-2 text-xs">
                    <span><b className="text-sm">{o.code}</b><br /><span className="text-gray-500">{o.description}</span></span>
                    <button className="font-bold text-brand" onClick={() => applyCoupon(o.code)}>Apply</button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="card text-sm">
          <h3 className="mb-3 font-extrabold">Bill details</h3>
          <div className="space-y-2 text-gray-600">
            <Line l="Item total" v={money(bill.itemTotal)} />
            {bill.discount > 0 && <Line l="Coupon discount" v={`-${money(bill.discount)}`} green />}
            <Line l="Delivery fee" v={bill.deliveryFee ? money(bill.deliveryFee) : 'FREE'} green={!bill.deliveryFee} />
            <Line l="GST (5%)" v={money(bill.gst)} />
          </div>
          <div className="mt-3 flex justify-between border-t border-dashed border-gray-300 pt-3 text-base font-extrabold"><span>To pay</span><span>{money(bill.total)}</span></div>
          <button className="btn-primary mt-4 w-full py-3.5 text-base" disabled={placing || showForm && addresses.length === 0} onClick={placeOrder}>
            {placing ? (payment === 'MOCK' ? 'Processing payment…' : 'Placing order…') : payment === 'MOCK' ? `Pay ${money(bill.total)}` : 'Place order'}
          </button>
        </section>
      </aside>
    </div>
  );
}
const Line = ({ l, v, green }) => <div className="flex justify-between"><span>{l}</span><span className={green ? 'font-bold text-green-600' : ''}>{v}</span></div>;
