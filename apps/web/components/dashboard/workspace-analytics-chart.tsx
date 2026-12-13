
"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ChartPoint {
  time: string;
  avgResponseTime: number | null;
  totalChecks: number;
  successRate: number | null;
}

interface Props {
  data: ChartPoint[];
  range: "24h" | "7d" | "30d";
}

export function WorkspaceAnalyticsChart({
  data,
  range,
}: Props) {
  function formatTime(value: string) {
    const date = new Date(value);

    return range === "24h"
      ? date.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
          timeZone: "UTC",
        })
      : date.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          timeZone: "UTC",
        });
  }

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5">

      <header className="mb-6">

        <h2 className="font-semibold">
          Average response time
        </h2>

        <p className="mt-1 text-sm text-zinc-500">
          Successful HTTP checks across all monitors.
          Times shown in UTC.
        </p>

      </header>

      {!data.some(
        (item) => item.avgResponseTime !== null
      ) ? (

        <div className="flex h-64 items-center justify-center text-sm text-zinc-500">
          No response-time data available.
        </div>

      ) : (

        <div className="h-75 w-full">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <AreaChart
              data={data}
              margin={{
                top: 10,
                right: 15,
                left: 0,
                bottom: 5,
              }}
            >

              <CartesianGrid
                strokeDasharray="4 4"
                vertical={false}
                stroke="#e4e4e7"
              />

              <XAxis
                dataKey="time"
                tickFormatter={formatTime}
                tick={{
                  fontSize: 12,
                  fill: "#71717a",
                }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tick={{
                  fontSize: 12,
                  fill: "#71717a",
                }}
                axisLine={false}
                tickLine={false}
                unit=" ms"
              />

              <Tooltip
                labelFormatter={(value) =>
                  formatTime(String(value))
                }
              />

              <Area
                type="monotone"
                dataKey="avgResponseTime"
                name="Response time (ms)"
                stroke="#059669"
                strokeWidth={2.5}
                fill="#10b981"
                fillOpacity={0.1}
                connectNulls={false}
                isAnimationActive={false}
              />

            </AreaChart>

          </ResponsiveContainer>

        </div>

      )}

    </section>
  );
}
