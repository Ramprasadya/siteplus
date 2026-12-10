
"use client";

import { useEffect } from "react";

import {
  useRouter,
} from "next/navigation";

import Link from "next/link";

import {
  ArrowLeft,
  Activity,
  Timer,
  Gauge,
  TriangleAlert,
  RefreshCw,
} from "lucide-react";

import { ResponseTimeChart } from "./response-time-chart";

import { CheckHistory } from "./check-history";

import { MonitorStatus } from "./monitor-status";

import type {
  getMonitorDetails,
} from "../../lib/monitors/monitor-analytics.service";

type MonitorDetailsData = Awaited<
  ReturnType<typeof getMonitorDetails>
>;

interface MonitorDetailsProps {
  workspaceId: string;
  data: MonitorDetailsData;
}

export function MonitorDetails({
  workspaceId,
  data,
}: MonitorDetailsProps) {

  const router = useRouter();

  const {
    monitor,
    analytics,
    history,
    incidents,
    range,
    openIncidents,
  } = data;

  const baseUrl =
    `/dashboard/${workspaceId}/monitors/${monitor.id}`;

  useEffect(() => {

    const timer = setInterval(() => {

      if (
        document.visibilityState === "visible"
      ) {
        router.refresh();
      }

    }, 15000);

    return () => clearInterval(timer);

  }, [router]);

  const cards = [
    {
      title: "Check success rate",

      // Match these names to your existing
      // getMonitorAnalytics return object.
      value:
        analytics?.successRate == null
          ? "—"
          : `${Number(analytics.successRate).toFixed(2)}%`,

      icon: Activity,
    },
    {
      title: "Average response",
      value:
        analytics?.avgResponseTime == null
          ? "—"
          : `${Math.round(analytics.avgResponseTime)} ms`,

      icon: Timer,
    },
    {
      title: "P95 response time",
      value:
        analytics?.p95ResponseTime == null
          ? "—"
          : `${Math.round(analytics.p95ResponseTime)} ms`,

      icon: Gauge,
    },
    {
      title: "Open incidents",
      value: openIncidents,
      icon: TriangleAlert,
    },
  ];

  return (

    <div className="space-y-6">

      <Link
        href={`/dashboard/${workspaceId}/monitors`}
        className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900"
      >
        <ArrowLeft size={16} />
        Back to monitors
      </Link>

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div className="min-w-0">

          <h1 className="text-3xl font-semibold tracking-tight">
            {monitor.name}
          </h1>

          <p className="mt-2 break-all text-sm text-zinc-500">
            {monitor.url}
          </p>

        </div>

        <MonitorStatus monitor={monitor} />

      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">

        <h2 className="font-semibold">
          Monitor analytics
        </h2>

        <div className="flex gap-2">

          {(["24h", "7d", "30d"] as const).map(
            (option) => (

              <Link
                key={option}
                href={`${baseUrl}?range=${option}`}
                className={`rounded-lg border px-3 py-2 text-sm ${
                  range === option
                    ? "border-zinc-900 bg-zinc-900 text-white"
                    : "border-zinc-200 bg-white text-zinc-600"
                }`}
              >
                {option}
              </Link>

            )
          )}

          <button
            type="button"
            aria-label="Refresh analytics"
            onClick={() => router.refresh()}
            className="rounded-lg border border-zinc-200 p-2"
          >
            <RefreshCw size={17} />
          </button>

        </div>

      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {cards.map((card) => {

          const Icon = card.icon;

          return (

            <article
              key={card.title}
              className="rounded-xl border border-zinc-200 p-5"
            >

              <div className="flex items-center justify-between gap-3">

                <p className="text-sm text-zinc-500">
                  {card.title}
                </p>

                <Icon
                  size={18}
                  className="text-zinc-400"
                />

              </div>

              <p className="mt-4 text-2xl font-semibold">
                {card.value}
              </p>

            </article>

          );
        })}

      </section>

      <CheckHistory history={history} />

      <ResponseTimeChart history={history} />

      <section className="rounded-xl border border-zinc-200 p-5">

        <h2 className="mb-5 text-lg font-semibold">
          Incident history
        </h2>

        {incidents.length === 0 ? (

          <div className="py-10 text-center text-sm text-zinc-500">
            No incidents found for this period.
          </div>

        ) : (

          <div className="space-y-4">

            {incidents.map((incident:any) => (

              <article
                key={incident.id}
                className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-100 pb-4 last:border-0"
              >

                <div>

                  <p className="font-medium">
                    {incident.cause}
                  </p>

                  <p className="mt-2 text-xs text-zinc-500">
                    Started:{" "}
                    {new Date(incident.startedAt)
                      .toLocaleString("en-IN")}
                  </p>

                  {incident.resolvedAt && (

                    <p className="mt-1 text-xs text-zinc-500">
                      Resolved:{" "}
                      {new Date(incident.resolvedAt)
                        .toLocaleString("en-IN")}
                    </p>

                  )}

                  {incident.duration !== null && (

                    <p className="mt-1 text-xs text-zinc-500">
                      Duration:{" "}
                      {Math.floor(incident.duration / 60)}m{" "}
                      {incident.duration % 60}s
                    </p>

                  )}

                </div>

                <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                  incident.status === "open"
                    ? "bg-red-50 text-red-600"
                    : "bg-emerald-50 text-emerald-600"
                }`}>
                  {incident.status}
                </span>

              </article>

            ))}

          </div>

        )}

      </section>

    </div>
  );
}
