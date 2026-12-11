export default function NotificationsLoading() {
  return (
    <div
      aria-busy="true"
      className="animate-pulse space-y-6"
    >
      <div className="space-y-3">
        <div className="h-8 w-48 rounded bg-zinc-200" />
        <div className="h-4 w-72 max-w-full rounded bg-zinc-100" />
      </div>

      <div className="space-y-5 rounded-xl border border-zinc-200 p-6">
        <div className="h-6 w-48 rounded bg-zinc-200" />

        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="flex justify-between"
          >
            <div className="space-y-2">
              <div className="h-4 w-32 rounded bg-zinc-200" />
              <div className="h-3 w-48 rounded bg-zinc-100" />
            </div>

            <div className="h-6 w-11 rounded-full bg-zinc-200" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-xl border border-zinc-200 p-5"
          >
            <div className="h-4 w-20 rounded bg-zinc-100" />
            <div className="h-8 w-12 rounded bg-zinc-200" />
          </div>
        ))}
      </div>

      <div className="h-64 rounded-xl border border-zinc-200 bg-zinc-50" />

    </div>
  );
}