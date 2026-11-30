export function TripCardsSkeleton({ count = 3 }) {
  return (
    <div
      data-testid="loading-skeleton"
      className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-5"
        >
          <div className="h-44 w-full animate-pulse rounded-2xl bg-slate-100" />
          <div className="mt-4 h-5 w-2/3 animate-pulse rounded-lg bg-slate-100" />
          <div className="mt-2 h-4 w-1/2 animate-pulse rounded-lg bg-slate-100" />
          <div className="mt-5 h-2.5 w-full animate-pulse rounded-full bg-slate-100" />
          <div className="mt-5 flex justify-between">
            <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-8 w-20 animate-pulse rounded-lg bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableRowsSkeleton({ rows = 4 }) {
  return (
    <div
      data-testid="table-loading-skeleton"
      className="divide-y divide-slate-100 rounded-3xl border border-slate-200 bg-white"
    >
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="space-y-2">
            <div className="h-4 w-48 animate-pulse rounded bg-slate-100" />
            <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
          </div>
          <div className="h-7 w-24 animate-pulse rounded-lg bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
