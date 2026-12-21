import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search, Star } from 'lucide-react';
import api, { errMsg } from '../api/client.js';
import RestaurantCard from '../components/RestaurantCard.jsx';
import { RestaurantCardSkeleton } from '../components/Skeletons.jsx';
import VegMark from '../components/VegMark.jsx';
import FoodImg from '../components/FoodImg.jsx';

const CATEGORIES = [
  ['Pizza', '🍕'], ['Biryani', '🍛'], ['Burgers', '🍔'], ['Chinese', '🥡'], ['Desserts', '🍰'],
  ['South Indian', '🥞'], ['North Indian', '🍲'], ['Healthy', '🥗'], ['Ice Cream', '🍨'],
];
const SORTS = [['rating', 'Top rated'], ['time', 'Delivery time'], ['costLow', 'Cost: Low to High'], ['costHigh', 'Cost: High to Low']];
const heroImg = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=70`;

export default function Home() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const cuisine = params.get('cuisine') || '';
  const veg = params.get('veg') === 'true';
  const rating = params.get('rating') || '';
  const maxTime = params.get('maxTime') || '';
  const sort = params.get('sort') || 'rating';

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const scroller = useRef(null);

  const update = (patch) =>
    setParams((prev) => {
      const n = new URLSearchParams(prev);
      Object.entries(patch).forEach(([k, v]) => (v === '' || v === null || v === false ? n.delete(k) : n.set(k, v)));
      return n;
    }, { replace: true });

  useEffect(() => {
    setLoading(true);
    const ctl = new AbortController();
    const timer = setTimeout(() => {
      api.get('/restaurants', { params: { q, cuisine, veg: veg || undefined, rating, maxTime, sort }, signal: ctl.signal })
        .then((r) => { setRestaurants(r.data); setError(''); })
        .catch((e) => { if (!ctl.signal.aborted) setError(errMsg(e)); })
        .finally(() => { if (!ctl.signal.aborted) setLoading(false); });
    }, q ? 300 : 0); // debounce live search
    return () => { clearTimeout(timer); ctl.abort(); };
  }, [q, cuisine, veg, rating, maxTime, sort]);

  const filtersActive = q || cuisine || veg || rating || maxTime;
  const scrollBy = (dx) => scroller.current?.scrollBy({ left: dx, behavior: 'smooth' });

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-[#e8590c] p-6 text-white sm:p-10">
        <div className="relative z-10 max-w-xl">
          <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl">Hungry? Your next meal is 30 minutes away.</h1>
          <p className="mt-3 text-white/90">Order from restaurants near you. Pay online or on delivery.</p>
          <div className="relative mt-6 max-w-md">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input aria-label="Search" value={q} onChange={(e) => update({ q: e.target.value })} placeholder="Try “biryani” or “brownie”" className="w-full rounded-2xl bg-white py-3.5 pl-12 pr-4 text-ink shadow-lg outline-none" />
          </div>
        </div>
        <div className="absolute -right-6 top-1/2 hidden -translate-y-1/2 gap-4 lg:flex">
          <div className="mt-10 h-56 w-44 -rotate-6 overflow-hidden rounded-3xl shadow-2xl"><FoodImg src={heroImg('photo-1513104890138-7c749659a591')} alt="Pizza" className="h-full w-full" /></div>
          <div className="h-56 w-44 rotate-6 overflow-hidden rounded-3xl shadow-2xl"><FoodImg src={heroImg('photo-1563379091339-03b21ab4a4f8')} alt="Biryani" className="h-full w-full" /></div>
        </div>
      </section>

      {/* Categories */}
      <section aria-label="Categories">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-extrabold">What's on your mind?</h2>
          <div className="hidden gap-2 md:flex">
            <button aria-label="Scroll left" onClick={() => scrollBy(-300)} className="rounded-full bg-white p-2 shadow-card"><ChevronLeft size={18} /></button>
            <button aria-label="Scroll right" onClick={() => scrollBy(300)} className="rounded-full bg-white p-2 shadow-card"><ChevronRight size={18} /></button>
          </div>
        </div>
        <div ref={scroller} className="no-scrollbar flex gap-5 overflow-x-auto pb-2">
          {CATEGORIES.map(([name, emoji]) => {
            const on = cuisine === name;
            return (
              <button key={name} aria-pressed={on} onClick={() => update({ cuisine: on ? '' : name })} className="group flex shrink-0 flex-col items-center gap-2">
                <span className={`flex h-20 w-20 items-center justify-center rounded-full bg-white text-4xl shadow-card transition group-hover:scale-105 ${on ? 'ring-4 ring-brand' : ''}`}>{emoji}</span>
                <span className={`text-sm font-bold ${on ? 'text-brand' : ''}`}>{name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filters */}
      <section>
        <h2 className="mb-3 text-xl font-extrabold">{cuisine ? `${cuisine} restaurants` : 'Restaurants to explore'}</h2>
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-2">
          <select aria-label="Sort by" value={sort} onChange={(e) => update({ sort: e.target.value === 'rating' ? '' : e.target.value })} className="chip appearance-none pr-4">
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <button aria-pressed={rating === '4'} onClick={() => update({ rating: rating === '4' ? '' : '4' })} className={`chip ${rating === '4' ? 'chip-on' : ''}`}><Star size={14} />Rating 4.0+</button>
          <button aria-pressed={veg} onClick={() => update({ veg: !veg })} className={`chip ${veg ? 'chip-on' : ''}`}><VegMark isVeg />Pure Veg</button>
          <button aria-pressed={maxTime === '30'} onClick={() => update({ maxTime: maxTime === '30' ? '' : '30' })} className={`chip ${maxTime === '30' ? 'chip-on' : ''}`}>Under 30 mins</button>
          {filtersActive && <button onClick={() => setParams({}, { replace: true })} className="shrink-0 px-2 text-sm font-bold text-brand">Clear all</button>}
        </div>
      </section>

      {/* Results */}
      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}. Is the API running on port 5000?</p>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <RestaurantCardSkeleton key={i} />)
          : restaurants.map((r) => <RestaurantCard key={r._id} r={r} />)}
      </div>
      {!loading && !error && restaurants.length === 0 && (
        <div className="card py-16 text-center">
          <p className="text-5xl">🍽️</p>
          <p className="mt-3 text-lg font-extrabold">No restaurants match your filters</p>
          <p className="text-gray-500">Try removing a filter or searching for something else.</p>
          <button className="btn-primary mt-4" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
        </div>
      )}
    </div>
  );
}
