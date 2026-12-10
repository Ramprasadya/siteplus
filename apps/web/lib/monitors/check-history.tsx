
import type {
  CheckHistoryItem,
} from "./analytics.types";

interface CheckHistoryProps {
  history: CheckHistoryItem[];
}

export function CheckHistory({
  history,
}: CheckHistoryProps) {

  const recentChecks = history.slice(-50);

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5">

      <div className="mb-5 flex items-center justify-between">

        <div>

          <h2 className="text-lg font-semibold">
            Recent checks
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Latest 50 monitoring requests
          </p>

        </div>

        <span className="text-xs text-zinc-500">
          {recentChecks.length} checks
        </span>

      </div>

      {recentChecks.length === 0 ? (

        <div className="py-8 text-center text-sm text-zinc-500">
          Waiting for monitoring data.
        </div>

      ) : (

        <>

          <div className="flex h-10 gap-1 overflow-hidden">

            {recentChecks.map((check) => (

              <div
                key={check.id}
                tabIndex={0}
                title={[
                  new Date(check.checkedAt)
                    .toLocaleString("en-IN"),
                  `Status: ${check.status}`,
                  `HTTP: ${check.statusCode ?? "N/A"}`,
                  `Latency: ${check.responseTime ?? "N/A"} ms`,
                ].join("\n")}
                aria-label={`Check ${check.status} at ${check.checkedAt}`}
                className={`min-w-1 flex-1 rounded-sm transition-opacity hover:opacity-70 ${
                  check.status === "up"
                    ? "bg-emerald-500"
                    : "bg-red-500"
                }`}
              />

            ))}

          </div>

          <div className="mt-3 flex justify-between text-xs text-zinc-500">
            <span>Earlier</span>
            <span>Latest</span>
          </div>

        </>

      )}

      <div className="mt-5 flex gap-5 text-xs text-zinc-500">

        <span className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-500" />
          Successful
        </span>

        <span className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-red-500" />
          Failed
        </span>

      </div>

    </section>
  );
}
