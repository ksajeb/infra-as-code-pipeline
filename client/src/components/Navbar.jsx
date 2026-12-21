import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronDown, LogOut, MapPin, Package, Search, ShieldCheck, ShoppingBag, User, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import Dropdown from './Dropdown.jsx';

const AREAS = ['Bandra West', 'Andheri East', 'Powai', 'Lower Parel', 'Juhu', 'Matunga', 'Dadar', 'Colaba'];

function SearchBox({ className = '' }) {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const value = pathname === '/' ? params.get('q') || '' : '';
  const onChange = (e) => {
    const v = e.target.value;
    if (pathname === '/')
      setParams((p) => { const n = new URLSearchParams(p); v ? n.set('q', v) : n.delete('q'); return n; }, { replace: true });
    else navigate(`/?q=${encodeURIComponent(v)}`);
  };
  return (
    <div className={`relative ${className}`}>
      <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
      <input type="search" aria-label="Search restaurants and dishes" value={value} onChange={onChange} placeholder="Search for restaurants or dishes" className="input rounded-full bg-gray-100 pl-10" />
    </div>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count, setOpen } = useCart();
  const navigate = useNavigate();
  const [area, setArea] = useState(() => localStorage.getItem('foodie_area') || 'Bandra West');
  const pick = (a, close) => { setArea(a); localStorage.setItem('foodie_area', a); close(); };

  const item = 'flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-gray-50';

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:gap-6">
        <Link to="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white"><UtensilsCrossed size={20} /></span>
          <span className="hidden sm:inline">foodie</span>
        </Link>

        <Dropdown triggerClass="flex max-w-[11rem] items-center gap-1.5 text-sm font-bold hover:text-brand" trigger={<><MapPin size={18} className="shrink-0 text-brand" /><span className="truncate">{area}</span><ChevronDown size={16} className="shrink-0" /></>} width="w-56">
          {(close) => (
            <>
              <p className="px-3 py-2 text-xs font-bold text-gray-400">Deliver to</p>
              {AREAS.map((a) => (
                <button key={a} onClick={() => pick(a, close)} className={`${item} ${a === area ? 'text-brand' : ''}`}>{a}</button>
              ))}
            </>
          )}
        </Dropdown>

        <SearchBox className="hidden flex-1 md:block" />
        <div className="flex-1 md:hidden" />

        <button onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`} className="relative rounded-full p-2.5 hover:bg-gray-100">
          <ShoppingBag size={22} />
          {count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs font-extrabold text-white">{count}</span>}
        </button>

        {user ? (
          <Dropdown align="right" width="w-56" triggerClass="flex items-center gap-2 rounded-full p-1 pr-3 hover:bg-gray-100" trigger={<><span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-soft font-extrabold text-brand-dark">{user.name[0].toUpperCase()}</span><span className="hidden text-sm font-bold sm:inline">{user.name.split(' ')[0]}</span></>}>
            {(close) => (
              <>
                <button className={item} onClick={() => { close(); navigate('/profile'); }}><User size={18} />Profile</button>
                <button className={item} onClick={() => { close(); navigate('/orders'); }}><Package size={18} />Orders</button>
                {user.role === 'admin' && <button className={item} onClick={() => { close(); navigate('/admin'); }}><ShieldCheck size={18} />Admin dashboard</button>}
                <button className={`${item} text-red-600`} onClick={() => { close(); logout(); navigate('/'); }}><LogOut size={18} />Log out</button>
              </>
            )}
          </Dropdown>
        ) : (
          <Link to="/login" className="btn-primary">Log in</Link>
        )}
      </div>
      <div className="px-4 pb-3 md:hidden"><SearchBox /></div>
    </header>
  );
}
