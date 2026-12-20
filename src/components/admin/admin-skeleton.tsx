export function KpisSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="h-28 rounded-2xl border border-border bg-card p-5 space-y-3"
        >
          <div className="h-4 w-28 rounded bg-muted" />
          <div className="h-8 w-16 rounded bg-muted/80" />
        </div>
      ))}
    </div>
  );
}

export function RecentListSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 space-y-4 animate-pulse">
      <div className="h-5 w-44 rounded bg-muted" />
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-14 rounded-xl bg-muted/60" />
      ))}
    </div>
  );
}

export function AdminTableSkeleton() {
  return (
    <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="Loading table">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="h-11 flex-1 rounded-xl bg-card border border-border" />
        <div className="h-11 w-full sm:w-52 rounded-xl bg-card border border-border" />
      </div>
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-12 rounded-lg bg-muted/60" />
        ))}
      </div>
    </div>
  );
}

export function AdminPageSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading admin page">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-56 rounded-xl bg-muted" />
          <div className="h-4 w-80 max-w-full rounded-lg bg-muted/70" />
        </div>
        <div className="h-10 w-36 rounded-xl bg-muted" />
      </div>
      <KpisSkeleton />
      <RecentListSkeleton />
    </div>
  );
}

export function AdminShellSkeleton() {
  return (
    <div className="min-h-screen flex bg-muted/40 animate-pulse">
      <aside className="hidden lg:block w-64 shrink-0 border-r border-border bg-card p-5 space-y-6">
        <div className="h-12 w-36 rounded-xl bg-muted" />
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-10 rounded-xl bg-muted/70" />
          ))}
        </div>
      </aside>
      <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <AdminPageSkeleton />
      </div>
    </div>
  );
}
