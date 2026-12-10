
"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useId } from "react";

import type {
  CheckHistoryItem,
} from "./analytics.types";

interface ResponseTimeChartProps {
  history: CheckHistoryItem[];
}

export function ResponseTimeChart({
  history,
}: ResponseTimeChartProps) {

  const gradientId = useId();

  const data = history.map((check) => ({
    time: new Date(check.checkedAt).getTime(),

    // Failed checks should not be interpreted
    // as successful website response times.
    responseTime:
      check.status === "up"
        ? check.responseTime
        : null,
  }));

  const hasData = data.some(
    (item) => item.responseTime !== null
  );

  return (
    <section className="min-w-0 rounded-xl border border-zinc-200 bg-white p-5">

      <header className="mb-6">

        <h2 className="text-lg font-semibold">
          Response time
        </h2>

        <p className="mt-1 text-sm text-zinc-500">
          Latency of the latest 100 checks within the selected range.
        </p>

      </header>

      {!hasData ? (

        <div className="flex h-[280px] items-center justify-center text-sm text-zinc-500">
          No successful response-time data available.
        </div>

      ) : (

        <div className="h-[280px] w-full min-w-0">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <AreaChart data={data}>

              <defs>
                <linearGradient
                  id={gradientId}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#10b981"
                    stopOpacity={0.25}
                  />

                  <stop
                    offset="100%"
                    stopColor="#10b981"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e4e4e7"
                vertical={false}
              />

              <XAxis
                dataKey="time"
                type="number"
                scale="time"
                domain={["dataMin", "dataMax"]}
                tickFormatter={(value) =>
                  new Date(value).toLocaleString(
                    "en-IN",
                    {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    }
                  )
                }
                tick={{
                  fontSize: 11,
                  fill: "#71717a",
                }}
                axisLine={false}
                tickLine={false}
                minTickGap={35}
              />

              <YAxis
                domain={[0, "auto"]}
                tickFormatter={(value) =>
                  `${value} ms`
                }
                tick={{
                  fontSize: 11,
                  fill: "#71717a",
                }}
                axisLine={false}
                tickLine={false}
                width={70}
              />

              <Tooltip
                labelFormatter={(value) =>
                  new Date(Number(value))
                    .toLocaleString("en-IN")
                }
                contentStyle={{
                  borderRadius: 10,
                  border: "1px solid #e4e4e7",
                  fontSize: 12,
                }}
              />

              <Area
                type="linear"
                dataKey="responseTime"
                name="Response time (ms)"
                stroke="#059669"
                strokeWidth={2}
                fill={`url(#${gradientId})`}
                connectNulls={false}
                isAnimationActive={false}
                dot={data.length === 1}
              />

            </AreaChart>

          </ResponsiveContainer>

        </div>

      )}

    </section>
  );
}
