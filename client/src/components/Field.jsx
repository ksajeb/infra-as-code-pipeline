export default function Field({ label, className = '', children }) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1 block font-semibold text-gray-600">{label}</span>
      {children}
    </label>
  );
}
