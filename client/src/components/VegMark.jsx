export default function VegMark({ isVeg }) {
  const border = isVeg ? 'border-green-600' : 'border-red-600';
  const dot = isVeg ? 'bg-green-600' : 'bg-red-600';
  return (
    <span title={isVeg ? 'Veg' : 'Non-veg'} className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border-2 ${border}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
    </span>
  );
}
