import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Clock, Search, Star, Tag } from 'lucide-react';
import api, { errMsg } from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';
import { groupBy, money } from '../utils/format.js';
import FoodImg from '../components/FoodImg.jsx';
import VegMark from '../components/VegMark.jsx';
import AddControl from '../components/AddControl.jsx';
import { MenuSkeleton, Skeleton } from '../components/Skeletons.jsx';

const DIETS = [['all', 'All'], ['veg', 'Veg'], ['nonveg', 'Non-veg']];

export default function RestaurantPage() {
  const { id } = useParams();
  const { add, remove, qtyOf } = useCart();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [diet, setDiet] = useState('all');
  const [collapsed, setCollapsed] = useState({});

  useEffect(() => {
    setData(null);
    api.get(`/restaurants/${id}`).then((r) => setData(r.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  const groups = useMemo(() => {
    if (!data) return [];
    const term = search.trim().toLowerCase();
    const items = data.menu.filter((m) =>
      (diet === 'all' || (diet === 'veg' ? m.isVeg : !m.isVeg)) &&
      (!term || m.name.toLowerCase().includes(term) || m.description.toLowerCase().includes(term)));
    return Object.entries(groupBy(items, 'category'));
  }, [data, search, diet]);

  if (error) return <p role="alert" className="card text-red-700">{error}. <Link to="/" className="font-bold text-brand">Back to restaurants</Link></p>;
  if (!data)
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Skeleton className="h-40 w-full rounded-2xl" /><Skeleton className="h-11 w-full" /><MenuSkeleton />
      </div>
    );

  const { restaurant: r } = data;
  const searching = search.trim().length > 0;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-bold text-gray-500 hover:text-brand"><ArrowLeft size={16} />All restaurants</Link>

      <header className="card">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold sm:text-3xl">{r.name}</h1>
            <p className="mt-1 text-gray-500">{r.cuisines.join(', ')}</p>
            <p className="text-sm text-gray-500">{r.address || r.area}</p>
          </div>
          <div className="shrink-0 rounded-xl border border-gray-200 p-2 text-center">
            <p className="flex items-center gap-1 text-base font-extrabold text-green-600"><Star size={15} fill="currentColor" />{r.rating.toFixed(1)}</p>
            <p className="mt-0.5 border-t border-gray-100 pt-0.5 text-[11px] font-semibold text-gray-500">{r.ratingCount.toLocaleString('en-IN')}+ ratings</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold">
          <span className="flex items-center gap-1.5"><Clock size={16} className="text-brand" />{r.deliveryTime} mins</span>
          <span>₹{r.costForTwo} for two</span>
          {!r.isOpen && <span className="rounded-lg bg-red-50 px-2 py-1 text-red-600">Currently closed</span>}
        </div>
        {r.offer && <p className="mt-4 flex items-center gap-2 rounded-xl border border-dashed border-brand bg-brand-soft px-3.5 py-2.5 text-sm font-bold text-brand-dark"><Tag size={16} />{r.offer}</p>}
      </header>

      {/* menu controls */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input aria-label="Search this menu" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search in ${r.name}`} className="input pl-10" />
        </div>
        <div role="group" aria-label="Diet filter" className="flex rounded-xl bg-white p-1 shadow-card">
          {DIETS.map(([k, l]) => (
            <button key={k} aria-pressed={diet === k} onClick={() => setDiet(k)} className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-bold transition ${diet === k ? 'bg-brand text-white' : 'text-gray-600'}`}>
              {k !== 'all' && <VegMark isVeg={k === 'veg'} />}{l}
            </button>
          ))}
        </div>
      </div>

      {/* accordions */}
      {groups.length === 0 && <div className="card py-12 text-center"><p className="text-4xl">🔍</p><p className="mt-2 font-extrabold">No dishes found</p><p className="text-sm text-gray-500">Try a different search or diet filter.</p></div>}
      {groups.map(([cat, items]) => {
        const isOpen = searching || !collapsed[cat];
        return (
          <section key={cat} className="card !p-0 overflow-hidden">
            <button aria-expanded={isOpen} onClick={() => setCollapsed((c) => ({ ...c, [cat]: !c[cat] }))} className="flex w-full items-center justify-between p-5 text-left">
              <h2 className="text-lg font-extrabold">{cat} <span className="text-gray-400">({items.length})</span></h2>
              <ChevronDown className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
              <ul className="divide-y divide-gray-100 border-t border-gray-100">
                {items.map((m) => (
                  <li key={m._id} className="flex justify-between gap-4 p-5">
                    <div className="min-w-0">
                      <VegMark isVeg={m.isVeg} />
                      {m.isBestseller && <p className="mt-1 flex items-center gap-1 text-xs font-extrabold text-brand"><Star size={12} fill="currentColor" />Bestseller</p>}
                      <h3 className="mt-1 font-bold">{m.name}</h3>
                      <p className="font-semibold">{money(m.price)}</p>
                      <p className="mt-1.5 line-clamp-2 text-sm text-gray-500">{m.description}</p>
                    </div>
                    <div className="relative shrink-0 pb-5">
                      <div className="group h-28 w-28 overflow-hidden rounded-2xl sm:h-32 sm:w-32">
                        <FoodImg src={m.image} alt={m.name} className="h-full w-full transition duration-500 group-hover:scale-110" />
                      </div>
                      <div className="absolute inset-x-0 bottom-0 flex justify-center">
                        {m.isAvailable && r.isOpen
                          ? <AddControl qty={qtyOf(m._id)} onAdd={() => add(r, m)} onRemove={() => remove(m._id)} />
                          : <span className="rounded-lg bg-gray-100 px-2 py-1 text-xs font-bold text-gray-500">Unavailable</span>}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
