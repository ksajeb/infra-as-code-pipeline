import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2, UtensilsCrossed } from 'lucide-react';
import api, { errMsg } from '../../api/client.js';
import { money } from '../../utils/format.js';
import Modal from '../../components/Modal.jsx';
import Field from '../../components/Field.jsx';
import FoodImg from '../../components/FoodImg.jsx';
import VegMark from '../../components/VegMark.jsx';
import { ListSkeleton } from '../../components/Skeletons.jsx';

const BLANK_R = { name: '', image: '', cuisines: '', rating: 4, deliveryTime: 30, costForTwo: 400, isPureVeg: false, offer: '', area: '', address: '', isOpen: true };
const BLANK_M = { name: '', description: '', price: '', image: '', category: '', isVeg: true, isBestseller: false, isAvailable: true };

export default function AdminRestaurants() {
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null); // restaurant form state or null
  const [menuFor, setMenuFor] = useState(null);

  const load = () => api.get('/restaurants').then((r) => setList(r.data)).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    const { _id, ...f } = editing;
    const body = { ...f, cuisines: String(f.cuisines).split(',').map((c) => c.trim()).filter(Boolean), rating: Number(f.rating), deliveryTime: Number(f.deliveryTime), costForTwo: Number(f.costForTwo) };
    try {
      if (_id) await api.put(`/restaurants/${_id}`, body); else await api.post('/restaurants', body);
      toast.success(_id ? 'Restaurant updated' : 'Restaurant added');
      setEditing(null); load();
    } catch (err) { toast.error(errMsg(err)); }
  };
  const remove = async (r) => {
    if (!window.confirm(`Delete ${r.name} and all its menu items?`)) return;
    try { await api.delete(`/restaurants/${r._id}`); toast.success('Restaurant deleted'); load(); }
    catch (err) { toast.error(errMsg(err)); }
  };
  const set = (k) => (e) => setEditing({ ...editing, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  return (
    <div className="space-y-4">
      <button className="btn-primary" onClick={() => setEditing(BLANK_R)}><Plus size={16} />Add restaurant</button>
      {!list ? <ListSkeleton /> : (
        <ul className="space-y-3">
          {list.map((r) => (
            <li key={r._id} className="card flex flex-wrap items-center gap-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl"><FoodImg src={r.image} alt="" className="h-full w-full" /></div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-extrabold">{r.name} {!r.isOpen && <span className="ml-1 rounded bg-red-50 px-1.5 py-0.5 text-xs text-red-600">Closed</span>}</p>
                <p className="truncate text-sm text-gray-500">{r.cuisines.join(', ')} · ★ {r.rating.toFixed(1)} · {r.deliveryTime} mins · {r.area}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn-ghost !px-3" onClick={() => setMenuFor(r)}><UtensilsCrossed size={16} />Menu</button>
                <button aria-label={`Edit ${r.name}`} className="btn-ghost !px-3" onClick={() => setEditing({ ...r, cuisines: r.cuisines.join(', ') })}><Pencil size={16} /></button>
                <button aria-label={`Delete ${r.name}`} className="btn-danger !px-3" onClick={() => remove(r)}><Trash2 size={16} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?._id ? 'Edit restaurant' : 'Add restaurant'}>
        {editing && (
          <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
            <Field label="Name"><input className="input" required value={editing.name} onChange={set('name')} /></Field>
            <Field label="Cuisines (comma separated)"><input className="input" required value={editing.cuisines} onChange={set('cuisines')} /></Field>
            <Field label="Image URL" className="sm:col-span-2"><input className="input" required value={editing.image} onChange={set('image')} placeholder="https://… or /public/images/pizza.jpg" /></Field>
            <Field label="Rating (0–5)"><input type="number" step="0.1" min="0" max="5" className="input" value={editing.rating} onChange={set('rating')} /></Field>
            <Field label="Delivery time (mins)"><input type="number" min="5" required className="input" value={editing.deliveryTime} onChange={set('deliveryTime')} /></Field>
            <Field label="Cost for two (₹)"><input type="number" min="0" required className="input" value={editing.costForTwo} onChange={set('costForTwo')} /></Field>
            <Field label="Offer text"><input className="input" value={editing.offer} onChange={set('offer')} placeholder="50% OFF up to ₹100" /></Field>
            <Field label="Area"><input className="input" value={editing.area} onChange={set('area')} /></Field>
            <Field label="Address"><input className="input" value={editing.address} onChange={set('address')} /></Field>
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={editing.isPureVeg} onChange={set('isPureVeg')} />Pure veg</label>
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={editing.isOpen} onChange={set('isOpen')} />Open for orders</label>
            <button className="btn-primary sm:col-span-2">Save restaurant</button>
          </form>
        )}
      </Modal>

      {menuFor && <MenuManager restaurant={menuFor} onClose={() => setMenuFor(null)} />}
    </div>
  );
}

function MenuManager({ restaurant, onClose }) {
  const [items, setItems] = useState(null);
  const [form, setForm] = useState(null);

  const load = () => api.get(`/restaurants/${restaurant._id}`).then((r) => setItems(r.data.menu)).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const { _id, ...f } = form;
    const body = { ...f, price: Number(f.price) };
    try {
      if (_id) await api.put(`/menu/${_id}`, body); else await api.post('/menu', { ...body, restaurant: restaurant._id });
      toast.success(_id ? 'Item updated' : 'Item added');
      setForm(null); load();
    } catch (err) { toast.error(errMsg(err)); }
  };
  const remove = async (m) => {
    if (!window.confirm(`Delete ${m.name}?`)) return;
    try { await api.delete(`/menu/${m._id}`); toast.success('Item deleted'); load(); }
    catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <Modal open onClose={onClose} title={`Menu · ${restaurant.name}`} wide>
      {form ? (
        <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
          <Field label="Item name"><input className="input" required value={form.name} onChange={set('name')} /></Field>
          <Field label="Category"><input className="input" required value={form.category} onChange={set('category')} placeholder="Pizzas, Desserts…" /></Field>
          <Field label="Price (₹)"><input type="number" min="0" required className="input" value={form.price} onChange={set('price')} /></Field>
          <Field label="Image URL"><input className="input" value={form.image} onChange={set('image')} /></Field>
          <Field label="Description" className="sm:col-span-2"><input className="input" value={form.description} onChange={set('description')} /></Field>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.isVeg} onChange={set('isVeg')} />Vegetarian</label>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.isBestseller} onChange={set('isBestseller')} />Bestseller</label>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.isAvailable} onChange={set('isAvailable')} />Available</label>
          <div className="flex gap-2 sm:col-span-2"><button className="btn-primary">Save item</button><button type="button" className="btn-ghost" onClick={() => setForm(null)}>Cancel</button></div>
        </form>
      ) : (
        <div className="space-y-3">
          <button className="btn-primary" onClick={() => setForm(BLANK_M)}><Plus size={16} />Add menu item</button>
          {!items ? <ListSkeleton rows={2} /> : items.length === 0 ? <p className="text-sm text-gray-500">No items yet.</p> : (
            <ul className="divide-y divide-gray-100">
              {items.map((m) => (
                <li key={m._id} className="flex items-center gap-3 py-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg"><FoodImg src={m.image} alt="" className="h-full w-full" /></div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="flex items-center gap-2 font-bold"><VegMark isVeg={m.isVeg} /><span className="truncate">{m.name}</span>{!m.isAvailable && <span className="text-xs text-red-600">(unavailable)</span>}</p>
                    <p className="text-gray-500">{m.category} · {money(m.price)}</p>
                  </div>
                  <button aria-label={`Edit ${m.name}`} className="btn-ghost !px-3" onClick={() => setForm({ ...m })}><Pencil size={16} /></button>
                  <button aria-label={`Delete ${m.name}`} className="btn-danger !px-3" onClick={() => remove(m)}><Trash2 size={16} /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Modal>
  );
}
