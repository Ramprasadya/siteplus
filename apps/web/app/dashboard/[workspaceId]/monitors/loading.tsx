export default function MonitorsLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading monitors"
      className="animate-pulse space-y-6"
    >

      <div className="flex justify-between">

        <div className="space-y-3">
          <div className="h-8 w-40 rounded bg-zinc-200" />
          <div className="h-4 w-60 rounded bg-zinc-100" />
        </div>

        <div className="h-10 w-32 rounded-lg bg-zinc-200" />

      </div>

      <div className="h-11 rounded-lg bg-zinc-100" />

      {Array.from({ length: 4 }).map((_, index) => (

        <div
          key={index}
          className="rounded-xl border border-zinc-200 p-5"
        >

          <div className="flex items-center gap-4">

            <div className="size-12 rounded-lg bg-zinc-200" />

            <div className="flex-1 space-y-2">
              <div className="h-4 w-40 rounded bg-zinc-200" />
              <div className="h-3 w-52 rounded bg-zinc-100" />
            </div>

            <div className="h-7 w-20 rounded-full bg-zinc-200" />

          </div>

          <div className="mt-6 grid grid-cols-4 gap-4">

            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-3 w-16 rounded bg-zinc-100" />
                <div className="h-4 w-12 rounded bg-zinc-200" />
              </div>
            ))}

          </div>

        </div>
      ))}

    </div>
  );
}