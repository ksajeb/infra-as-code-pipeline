export const Skeleton = ({ className = '' }) => <div className={`animate-pulse rounded-xl bg-gray-200 ${className}`} />;

export const RestaurantCardSkeleton = () => (
  <div className="rounded-2xl bg-white p-3 shadow-card">
    <Skeleton className="h-44 w-full rounded-2xl" />
    <Skeleton className="mt-3 h-5 w-3/4" />
    <Skeleton className="mt-2 h-4 w-1/2" />
    <Skeleton className="mt-2 h-4 w-2/3" />
  </div>
);

export const MenuSkeleton = () => (
  <div className="space-y-4">
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className="flex justify-between gap-4 rounded-2xl bg-white p-5 shadow-card">
        <div className="flex-1 space-y-2"><Skeleton className="h-4 w-4" /><Skeleton className="h-5 w-1/2" /><Skeleton className="h-4 w-1/4" /><Skeleton className="h-4 w-3/4" /></div>
        <Skeleton className="h-28 w-28 rounded-2xl" />
      </div>
    ))}
  </div>
);

export const ListSkeleton = ({ rows = 3 }) => (
  <div className="space-y-4">{Array.from({ length: rows }).map((_, i) => <Skeleton key={i} className="h-28 w-full rounded-2xl" />)}</div>
);
