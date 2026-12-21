import { useState } from 'react';
import Field from './Field.jsx';

export default function AddressForm({ onSave, onCancel, saving }) {
  const [f, setF] = useState({ label: 'Home', line1: '', landmark: '', city: 'Mumbai', pincode: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(f); }} className="grid gap-3 sm:grid-cols-2">
      <Field label="Save as">
        <select className="input" value={f.label} onChange={set('label')}><option>Home</option><option>Work</option><option>Other</option></select>
      </Field>
      <Field label="Pincode"><input className="input" required pattern="[0-9]{6}" title="6-digit pincode" value={f.pincode} onChange={set('pincode')} /></Field>
      <Field label="Flat / building / street" className="sm:col-span-2"><input className="input" required value={f.line1} onChange={set('line1')} /></Field>
      <Field label="Landmark (optional)"><input className="input" value={f.landmark} onChange={set('landmark')} /></Field>
      <Field label="City"><input className="input" required value={f.city} onChange={set('city')} /></Field>
      <div className="flex gap-2 sm:col-span-2">
        <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save address'}</button>
        {onCancel && <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
