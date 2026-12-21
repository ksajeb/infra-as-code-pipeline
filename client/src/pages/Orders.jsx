import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import api, { errMsg } from '../api/client.js';
import { formatDate, money } from '../utils/format.js';
import FoodImg from '../components/FoodImg.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { ListSkeleton } from '../components/Skeletons.jsx';

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/orders/mine').then((r) => setOrders(r.data)).catch((e) => setError(errMsg(e))); }, []);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-5 text-2xl font-extrabold">Your orders</h1>
      {error && <p role="alert" className="card text-red-700">{error}</p>}
      {!orders && !error && <ListSkeleton />}
      {orders?.length === 0 && (
        <div className="card py-14 text-center">
          <Package size={44} className="mx-auto text-gray-300" />
          <p className="mt-3 text-lg font-extrabold">No orders yet</p>
          <Link to="/" className="btn-primary mt-4">Order something tasty</Link>
        </div>
      )}
      <ul className="space-y-4">
        {orders?.map((o) => (
          <li key={o._id}>
            <Link to={`/orders/${o._id}`} className="card flex gap-4 transition hover:shadow-lg">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl"><FoodImg src={o.restaurant?.image} alt="" className="h-full w-full" /></div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2"><h2 className="truncate font-extrabold">{o.restaurant?.name}</h2><StatusBadge status={o.status} /></div>
                <p className="mt-0.5 truncate text-sm text-gray-500">{o.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}</p>
                <p className="mt-1 flex justify-between text-sm"><span className="text-gray-400">{formatDate(o.createdAt)}</span><span className="font-extrabold">{money(o.bill.total)}</span></p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
