export default function Loading() {
  return (
    <div
      aria-busy="true"
      className="animate-pulse space-y-6"
    >

      <div className="space-y-3">
        <div className="h-8 w-40 rounded bg-zinc-200" />

        <div className="h-4 w-72 max-w-full rounded bg-zinc-100" />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

        {Array.from({ length: 4 }).map(
          (_, index) => (

            <div
              key={index}
              className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5"
            >

              <div className="h-4 w-24 rounded bg-zinc-200" />

              <div className="h-8 w-20 rounded bg-zinc-100" />

            </div>

          )
        )}

      </div>

      <div className="h-72 rounded-xl border border-zinc-200 bg-zinc-50" />

      <div className="h-48 rounded-xl border border-zinc-200 bg-zinc-50" />

    </div>
  );
}