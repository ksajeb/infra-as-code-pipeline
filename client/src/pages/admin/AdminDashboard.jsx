import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ClipboardList, IndianRupee, LayoutDashboard, Store, Users, Utensils } from 'lucide-react';
import api, { errMsg } from '../../api/client.js';
import { formatDate, money } from '../../utils/format.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import { Skeleton } from '../../components/Skeletons.jsx';
import AdminRestaurants from './AdminRestaurants.jsx';
import AdminOrders from './AdminOrders.jsx';

const TABS = [['overview', 'Overview', LayoutDashboard], ['restaurants', 'Restaurants & menus', Store], ['orders', 'Orders', ClipboardList]];

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Admin dashboard</h1>
      <div role="tablist" className="no-scrollbar flex gap-2 overflow-x-auto">
        {TABS.map(([k, label, Icon]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`chip !px-4 !py-2 ${tab === k ? 'chip-on' : ''}`}><Icon size={16} />{label}</button>
        ))}
      </div>
      {tab === 'overview' && <Overview />}
      {tab === 'restaurants' && <AdminRestaurants />}
      {tab === 'orders' && <AdminOrders />}
    </div>
  );
}

function Overview() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState(null);
  useEffect(() => {
    Promise.all([api.get('/orders/admin/stats'), api.get('/orders/admin/all')])
      .then(([s, o]) => { setStats(s.data); setRecent(o.data.slice(0, 6)); })
      .catch((e) => toast.error(errMsg(e)));
  }, []);

  const cards = stats && [
    ['Revenue (delivered)', money(stats.revenue), IndianRupee], ['Total orders', stats.totalOrders, ClipboardList],
    ['Active orders', stats.activeOrders, Utensils], ['Restaurants', stats.restaurants, Store], ['Customers', stats.customers, Users],
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {cards ? cards.map(([l, v, Icon]) => (
          <div key={l} className="card"><Icon className="text-brand" size={22} /><p className="mt-3 text-2xl font-extrabold">{v}</p><p className="text-sm text-gray-500">{l}</p></div>
        )) : Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
      </div>
      <section className="card">
        <h2 className="mb-3 font-extrabold">Recent orders</h2>
        {!recent ? <Skeleton className="h-32" /> : recent.length === 0 ? <p className="text-sm text-gray-500">No orders yet.</p> : (
          <ul className="divide-y divide-gray-100 text-sm">
            {recent.map((o) => (
              <li key={o._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span><b>#{o._id.slice(-6).toUpperCase()}</b> · {o.user?.name} · {o.restaurant?.name}</span>
                <span className="flex items-center gap-3"><span className="text-gray-400">{formatDate(o.createdAt)}</span><b>{money(o.bill.total)}</b><StatusBadge status={o.status} /></span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
