import { STATUS_LABEL, STATUS_STYLE } from '../utils/format.js';

export default function StatusBadge({ status }) {
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[status]}`}>{STATUS_LABEL[status]}</span>;
}
