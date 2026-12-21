import { Minus, Plus } from 'lucide-react';

// ADD button that turns into a  - qty +  stepper.
export default function AddControl({ qty, onAdd, onRemove, disabled }) {
  return (
    <div className="h-10 w-24">
      {qty === 0 ? (
        <button disabled={disabled} onClick={onAdd} className="h-full w-full rounded-xl border border-gray-200 bg-white text-sm font-extrabold text-green-600 shadow-sm transition hover:bg-green-50 disabled:opacity-50">ADD</button>
      ) : (
        <div className="flex h-full items-center justify-between rounded-xl border border-gray-200 bg-white text-green-600 shadow-sm">
          <button aria-label="Remove one" onClick={onRemove} className="flex h-full w-8 items-center justify-center"><Minus size={16} /></button>
          <span className="text-sm font-extrabold">{qty}</span>
          <button aria-label="Add one" onClick={onAdd} className="flex h-full w-8 items-center justify-center"><Plus size={16} /></button>
        </div>
      )}
    </div>
  );
}
