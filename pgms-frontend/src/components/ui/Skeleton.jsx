export const SkeletonCard = ({ lines = 2 }) => (
  <div className="card p-4 space-y-3">
    <div className="skeleton h-4 w-3/4 rounded-lg" />
    {Array.from({ length: lines - 1 }, (_, i) => (
      <div
        key={i}
        className={`skeleton h-3 rounded-lg ${i % 2 === 0 ? "w-1/2" : "w-2/3"}`}
      />
    ))}
  </div>
);

export const SkeletonInfoCard = () => (
  <div className="card p-4 flex items-center gap-4">
    <div className="skeleton w-11 h-11 rounded-2xl shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="skeleton h-2.5 w-16 rounded" />
      <div className="skeleton h-5 w-14 rounded" />
    </div>
  </div>
);

export const SkeletonTable = ({ rows = 5 }) => (
  <div className="card overflow-hidden">
    <div className="p-4" style={{ borderBottom: "1px solid var(--border)" }}>
      <div className="skeleton h-3.5 w-28 rounded" />
    </div>
    <div className="divide-y divide-[var(--border)]">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3">
          <div className="skeleton w-8 h-8 rounded-full shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="skeleton h-3 w-36 rounded" />
            <div className="skeleton h-2.5 w-20 rounded" />
          </div>
          <div className="skeleton h-5 w-14 rounded-full" />
        </div>
      ))}
    </div>
  </div>
);

export const SkeletonGrid = ({ count = 4 }) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
    {Array.from({ length: count }, (_, i) => (
      <SkeletonInfoCard key={i} />
    ))}
  </div>
);

export const SkeletonText = ({ lines = 3 }) => (
  <div className="space-y-2">
    {Array.from({ length: lines }, (_, i) => (
      <div
        key={i}
        className={`skeleton h-3 rounded ${
          i === lines - 1 ? "w-2/3" : "w-full"
        }`}
      />
    ))}
  </div>
);
