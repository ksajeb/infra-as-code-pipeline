import { motion } from 'framer-motion';
import { Bike, ChefHat, ClipboardCheck, PackageCheck, XCircle } from 'lucide-react';
import { STATUS_STEPS, formatDate } from '../utils/format.js';

const ICONS = { placed: ClipboardCheck, preparing: ChefHat, out_for_delivery: Bike, delivered: PackageCheck };

export default function OrderTracker({ status, history = [] }) {
  if (status === 'cancelled')
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-red-50 p-4 text-red-700">
        <XCircle />
        <div><p className="font-bold">Order cancelled</p><p className="text-sm">Any online payment is marked as refunded.</p></div>
      </div>
    );

  const idx = STATUS_STEPS.findIndex((s) => s.key === status);
  const at = (k) => history.find((h) => h.status === k)?.at;

  return (
    <div className="relative pt-2">
      <div className="absolute left-[12.5%] right-[12.5%] top-[30px] h-1 rounded bg-gray-200">
        <motion.div className="h-full rounded bg-brand" initial={{ width: 0 }} animate={{ width: `${(idx / (STATUS_STEPS.length - 1)) * 100}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} />
      </div>
      <ol className="relative grid grid-cols-4">
        {STATUS_STEPS.map((s, i) => {
          const Icon = ICONS[s.key];
          const done = i <= idx;
          const current = i === idx && status !== 'delivered';
          return (
            <li key={s.key} className="flex flex-col items-center text-center" aria-current={current ? 'step' : undefined}>
              <span className={`relative flex h-12 w-12 items-center justify-center rounded-full border-4 border-[#f7f7f9] transition-colors duration-500 ${done ? 'bg-brand text-white' : 'bg-gray-200 text-gray-400'}`}>
                {current && <span className="absolute inset-0 animate-ping rounded-full bg-brand/40" />}
                <Icon size={20} className="relative" />
              </span>
              <span className={`mt-2 text-xs font-bold sm:text-sm ${done ? 'text-ink' : 'text-gray-400'}`}>{s.label}</span>
              <span className="text-[11px] text-gray-400">{at(s.key) ? formatDate(at(s.key)) : ''}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
