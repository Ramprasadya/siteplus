
import Link from "next/link";

import {
  Activity,
  CircleCheck,
  Timer,
  CircleAlert,
  ArrowUpRight,
} from "lucide-react";

import {
  PERMISSIONS,
} from "@sitepulse/database";

import {
  requireWorkspace,
} from "../../../../lib/auth/require-workspace";

import {
  getWorkspaceAnalytics,
  parseWorkspaceAnalyticsRange,
} from "../../../../lib/monitors/workspace-analytics.service";

import {
  WorkspaceAnalyticsChart,
} from "../../../../components/dashboard/workspace-analytics-chart";

interface Props {
  params: Promise<{
    workspaceId: string;
  }>;

  searchParams: Promise<{
    range?: string;
  }>;
}

export default async function AnalyticsPage({
  params,
  searchParams,
}: Props) {

  const { workspaceId } = await params;

  const access = await requireWorkspace(
    workspaceId,
    PERMISSIONS.ANALYTICS_VIEW
  );

  const query = await searchParams;

  const range = parseWorkspaceAnalyticsRange(
    query.range
  );

  const data = await getWorkspaceAnalytics(
    access.workspaceId,
    range
  );

  const cards = [
    {
      title: "Total checks",
      value:
        data.summary.totalChecks.toLocaleString(),
      icon: Activity,
      color: "text-zinc-700",
    },
    {
      title: "Check success rate",
      value:
        data.summary.successRate !== null
          ? `${data.summary.successRate.toFixed(2)}%`
          : "—",
      icon: CircleCheck,
      color: "text-emerald-600",
    },
    {
      title: "Avg. response time",
      value:
        data.summary.avgResponseTime !== null
          ? `${data.summary.avgResponseTime} ms`
          : "—",
      icon: Timer,
      color: "text-blue-600",
    },
    {
      title: "Failed checks",
      value:
        data.summary.failedChecks.toLocaleString(),
      icon: CircleAlert,
      color: "text-red-600",
    },
  ];

  return (
    <div className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Analytics
          </h1>

          <p className="mt-2 text-sm text-zinc-500">
            Monitor performance across your workspace.
          </p>
        </div>

        <div className="flex rounded-lg border border-zinc-200 bg-white p-1">

          {(["24h", "7d", "30d"] as const).map(
            (item) => (

              <Link
                key={item}

                href={`/dashboard/${workspaceId}/analytics?range=${item}`}

                className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                  range === item
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-500 hover:bg-zinc-100"
                }`}
              >
                {item}
              </Link>

            )
          )}

        </div>

      </header>

      {/* Summary statistics */}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {cards.map((card) => (

          <article
            key={card.title}
            className="rounded-xl border border-zinc-200 bg-white p-5"
          >

            <div className="flex items-center justify-between gap-2">

              <p className="text-sm text-zinc-500">
                {card.title}
              </p>

              <card.icon
                size={19}
                className={card.color}
              />

            </div>

            <p className="mt-4 text-2xl font-semibold sm:text-3xl">
              {card.value}
            </p>

          </article>

        ))}

      </section>

      {/* Response time graph */}

      <WorkspaceAnalyticsChart
        data={data.chart}
        range={range}
      />

      {/* Monitor performance */}

      <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white">

        <header className="border-b border-zinc-100 p-5">

          <h2 className="font-semibold">
            Monitor performance
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Compare individual monitoring results.
          </p>

        </header>

        <div className="overflow-x-auto">

          <table className="w-full whitespace-nowrap text-left text-sm">

            <thead className="bg-zinc-50 text-zinc-500">

              <tr>
                <th className="p-4 font-medium">Monitor</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Checks</th>
                <th className="p-4 font-medium">Success rate</th>
                <th className="p-4 font-medium">Avg. response</th>
                <th className="p-4 font-medium">Details</th>
              </tr>

            </thead>

            <tbody className="divide-y divide-zinc-100">

              {data.monitors.map((monitor) => (

                <tr
                  key={monitor.id}
                  className="hover:bg-zinc-50"
                >

                  <td className="p-4 font-medium">
                    {monitor.name}
                  </td>

                  <td className="p-4">

                    <span className={`capitalize ${
                      monitor.status === "up"
                        ? "text-emerald-600"
                        : monitor.status === "down"
                          ? "text-red-600"
                          : "text-zinc-500"
                    }`}>

                      {monitor.status}

                    </span>

                  </td>

                  <td className="p-4">
                    {monitor.totalChecks.toLocaleString()}
                  </td>

                  <td className="p-4">
                    {monitor.successRate !== null
                      ? `${monitor.successRate.toFixed(2)}%`
                      : "—"}
                  </td>

                  <td className="p-4">
                    {monitor.avgResponseTime !== null
                      ? `${monitor.avgResponseTime} ms`
                      : "—"}
                  </td>

                  <td className="p-4">

                    <Link
                      href={`/dashboard/${workspaceId}/monitors/${monitor.id}`}
                      className="inline-flex items-center gap-1 font-medium text-emerald-600"
                    >

                      View
                      <ArrowUpRight size={14} />

                    </Link>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {data.monitors.length === 0 && (

          <div className="p-12 text-center text-sm text-zinc-500">
            Create your first monitor to view analytics.
          </div>

        )}

      </section>

    </div>
  );
}
