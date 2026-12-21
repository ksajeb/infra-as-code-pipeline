import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapPin, Package, Plus, Trash2 } from 'lucide-react';
import api, { errMsg } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Field from '../components/Field.jsx';
import AddressForm from '../components/AddressForm.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [f, setF] = useState({ name: user.name, phone: user.phone || '' });
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    try { const { data } = await api.put('/auth/me', f); setUser(data.user); toast.success('Profile updated'); }
    catch (err) { toast.error(errMsg(err)); }
  };
  const addAddress = async (form) => {
    setBusy(true);
    try { const { data } = await api.post('/auth/me/addresses', form); setUser({ ...user, addresses: data.addresses }); setAdding(false); toast.success('Address saved'); }
    catch (err) { toast.error(errMsg(err)); }
    setBusy(false);
  };
  const removeAddress = async (id) => {
    try { const { data } = await api.delete(`/auth/me/addresses/${id}`); setUser({ ...user, addresses: data.addresses }); toast.success('Address removed'); }
    catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-extrabold">My profile</h1>

      <form onSubmit={saveProfile} className="card grid gap-4 sm:grid-cols-2">
        <Field label="Name"><input className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Phone"><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
        <Field label="Email" className="sm:col-span-2"><input className="input bg-gray-50" disabled value={user.email} /></Field>
        <div className="flex items-center justify-between gap-3 sm:col-span-2">
          <button className="btn-primary">Save changes</button>
          <Link to="/orders" className="btn-ghost"><Package size={16} />View order history</Link>
        </div>
      </form>

      <section className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-extrabold"><MapPin size={20} className="text-brand" />Saved addresses</h2>
          {!adding && <button className="btn-ghost" onClick={() => setAdding(true)}><Plus size={16} />Add</button>}
        </div>
        {user.addresses.length === 0 && !adding && <p className="text-sm text-gray-500">No saved addresses yet. Add one to check out faster.</p>}
        <ul className="grid gap-3 sm:grid-cols-2">
          {user.addresses.map((a) => (
            <li key={a._id} className="flex items-start justify-between gap-2 rounded-2xl border border-gray-200 p-4 text-sm">
              <div><p className="font-extrabold">{a.label}</p><p className="text-gray-600">{a.line1}{a.landmark ? `, ${a.landmark}` : ''}</p><p className="text-gray-600">{a.city} - {a.pincode}</p></div>
              <button aria-label={`Delete ${a.label} address`} onClick={() => removeAddress(a._id)} className="rounded-full p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
            </li>
          ))}
        </ul>
        {adding && <div className="mt-5 border-t border-gray-100 pt-5"><AddressForm onSave={addAddress} onCancel={() => setAdding(false)} saving={busy} /></div>}
      </section>
    </div>
  );
}
