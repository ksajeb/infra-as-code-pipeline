import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import FoodImg from './FoodImg.jsx';

export default function RestaurantCard({ r }) {
  return (
    <Link to={`/restaurant/${r._id}`} className={`group block rounded-2xl bg-white p-3 shadow-card transition hover:shadow-xl ${r.isOpen ? '' : 'opacity-70 grayscale'}`}>
      <div className="relative h-44 overflow-hidden rounded-2xl">
        <FoodImg src={r.image} alt={r.name} className="h-full w-full transition duration-500 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-transparent" />
        {r.offer && <span className="absolute bottom-3 left-3 right-3 text-lg font-extrabold leading-tight text-white">{r.offer}</span>}
        {!r.isOpen && <span className="absolute left-3 top-3 rounded-lg bg-black/70 px-2 py-1 text-xs font-bold text-white">Closed</span>}
      </div>
      <div className="px-1 pb-1 pt-3">
        <h3 className="truncate text-lg font-extrabold">{r.name}</h3>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm font-bold">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-600 text-white"><Star size={11} fill="currentColor" /></span>
          {r.rating.toFixed(1)} <span className="text-gray-300">•</span> {r.deliveryTime} mins
        </p>
        <p className="mt-1 truncate text-sm text-gray-500">{r.cuisines.join(', ')}</p>
        <p className="truncate text-sm text-gray-500">{r.area} · ₹{r.costForTwo} for two</p>
      </div>
    </Link>
  );
}
