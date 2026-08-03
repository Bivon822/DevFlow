export default function Loading() {
  return (
    <main className="page-shell">
      <div className="mb-6 rounded-2xl border border-[var(--border)] bg-white/80 p-4 shadow-sm">
        <div className="mb-3 h-3 w-32 animate-pulse rounded-full bg-[var(--accent-soft)]" />
        <div className="h-5 w-56 animate-pulse rounded-full bg-[var(--accent-soft)]" />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {['To Do', 'In Progress', 'Done'].map((label) => (
          <div
            key={label}
            className="min-h-[220px] rounded-2xl border border-[var(--border)] bg-[linear-gradient(145deg,var(--panel),var(--panel-2))] p-3 shadow-sm"
          >
            <div className="mb-3 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
              <div className="h-3 w-20 animate-pulse rounded-full bg-[var(--accent-soft)]" />
            </div>
            <div className="space-y-2">
              <div className="h-14 animate-pulse rounded-xl bg-[var(--accent-soft)]" />
              <div className="h-14 animate-pulse rounded-xl bg-[var(--accent-soft)]" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}