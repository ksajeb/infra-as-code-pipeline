import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/client.js';
import { STATUS_LABEL, formatDate, money } from '../../utils/format.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import { ListSkeleton } from '../../components/Skeletons.jsx';

const FILTERS = ['', 'placed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    let alive = true;
    const load = () => api.get('/orders/admin/all', { params: { status: filter || undefined } })
      .then((r) => alive && setOrders(r.data)).catch((e) => toast.error(errMsg(e)));
    setOrders(null);
    load();
    const t = setInterval(load, 15000); // pick up new orders automatically
    return () => { alive = false; clearInterval(t); };
  }, [filter]);

  const setStatus = async (o, status) => {
    try {
      const { data } = await api.put(`/orders/${o._id}/status`, { status });
      setOrders((list) => list.map((x) => (x._id === o._id ? { ...x, status: data.status, paymentStatus: data.paymentStatus } : x)));
      toast.success(`Order marked as ${STATUS_LABEL[status]}`);
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-4">
      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {FILTERS.map((f) => <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={`chip ${filter === f ? 'chip-on' : ''}`}>{f ? STATUS_LABEL[f] : 'All'}</button>)}
      </div>
      {!orders ? <ListSkeleton /> : orders.length === 0 ? <div className="card py-12 text-center text-gray-500">No orders here.</div> : (
        <ul className="space-y-3">
          {orders.map((o) => {
            const final = ['delivered', 'cancelled'].includes(o.status);
            return (
              <li key={o._id} className="card grid gap-3 md:grid-cols-[1.2fr_1.5fr_auto_auto] md:items-center">
                <div>
                  <p className="font-extrabold">#{o._id.slice(-6).toUpperCase()} · {o.restaurant?.name}</p>
                  <p className="text-sm text-gray-500">{o.user?.name} · {formatDate(o.createdAt)}</p>
                </div>
                <p className="text-sm text-gray-600">{o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}<br /><span className="text-gray-400">{o.address.line1}, {o.address.city}</span></p>
                <div className="text-sm md:text-right"><p className="font-extrabold">{money(o.bill.total)}</p><p className="text-gray-500">{o.paymentMethod} · {o.paymentStatus}</p></div>
                <div className="flex items-center gap-2">
                  {final ? <StatusBadge status={o.status} /> : (
                    <select aria-label="Update order status" className="input !py-2" value={o.status} onChange={(e) => setStatus(o, e.target.value)}>
                      {Object.entries(STATUS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                    </select>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
