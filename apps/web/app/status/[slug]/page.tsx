
import { notFound } from "next/navigation";

import {
  Activity,
  CircleCheck,
  CircleAlert,
  Clock,
} from "lucide-react";

import {
  getPublicStatusPage,
} from "../../../lib/status-page/public-status.service";

import {
  StatusPageRefresh,
} from "../../../components/status-page/status-page-refresh";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata = {
  title: "Service Status | SitePulse",
  robots: {
    index: false,
    follow: false,
  },
};

interface StatusPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function PublicStatusPage({
  params,
}: StatusPageProps) {

  const { slug } = await params;

  const data = await getPublicStatusPage(slug);

  if (!data) {
    notFound();
  }

  const activeServices = data.services.filter(
    (service) => service.status !== "paused"
  );

  const downCount = activeServices.filter(
    (service) => service.status === "down"
  ).length;

  const unknownCount = activeServices.filter(
    (service) =>
      service.status === "pending" ||
      service.status === "unknown"
  ).length;

  const overallStatus =
    activeServices.length === 0
      ? "No active services"
      : downCount === activeServices.length
        ? "Major outage"
        : downCount > 0
          ? "Partial outage"
          : unknownCount > 0
            ? "Awaiting monitoring data"
            : "All systems operational";

  const overallStyles =
    downCount > 0
      ? "border-red-200 bg-red-50 text-red-700"
      : unknownCount > 0 ||
          activeServices.length === 0
        ? "border-amber-200 bg-amber-50 text-amber-700"
        : "border-emerald-200 bg-emerald-50 text-emerald-700";

  const OverallIcon =
    downCount > 0
      ? CircleAlert
      : unknownCount > 0 ||
          activeServices.length === 0
        ? Clock
        : CircleCheck;

  const statusLabels = {
    up: "Operational",
    down: "Unavailable",
    pending: "Pending",
    paused: "Paused",
    unknown: "Unknown",
  };

  const statusColors = {
    up: "text-emerald-600",
    down: "text-red-600",
    pending: "text-amber-600",
    paused: "text-zinc-500",
    unknown: "text-amber-600",
  };

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-12 text-zinc-900">

      <StatusPageRefresh />

      <div className="mx-auto max-w-4xl space-y-8">

        {/* Page header */}

        <header className="py-6 text-center">

          <Activity className="mx-auto mb-4 size-10 text-emerald-600" />

          <h1 className="text-3xl font-semibold tracking-tight">
            {data.title}
          </h1>

          <p className="mt-3 text-zinc-500">
            {data.description}
          </p>

        </header>

        {/* Overall status */}

        <section className={`flex items-center gap-4 rounded-xl border p-6 ${overallStyles}`}>

          <OverallIcon className="size-8 shrink-0" />

          <div>

            <h2 className="text-xl font-semibold">
              {overallStatus}
            </h2>

            <p className="mt-1 text-sm opacity-80">
              Current status of published services
            </p>

          </div>

        </section>

        {/* Published services */}

        <section className="space-y-4">

          <h2 className="text-lg font-semibold">
            Service availability
          </h2>

          {data.services.length === 0 && (

            <div className="rounded-xl border bg-white p-12 text-center text-sm text-zinc-500">
              No services have been published.
            </div>

          )}

          {data.services.map((service) => (

            <article
              key={service.id}
              className="rounded-xl border border-zinc-200 bg-white p-5"
            >

              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                <h3 className="font-medium">
                  {service.name}
                </h3>

                <span className={`text-sm font-medium ${statusColors[service.status]}`}>
                  {statusLabels[service.status]}
                </span>

              </div>

              {service.history.length > 0 ? (

                <>

                  <div className="flex h-9 gap-1">

                    {service.history.map((check, index) => (

                      <div
                        key={`${check.checkedAt}-${index}`}
                        title={`${check.status} — ${check.checkedAt}`}
                        className={`min-w-0 flex-1 rounded-sm ${
                          check.status === "up"
                            ? "bg-emerald-500"
                            : "bg-red-500"
                        }`}
                      />

                    ))}

                  </div>

                  <div className="mt-3 flex justify-between gap-2 text-xs text-zinc-500">

                    <span>Earlier</span>

                    <span>
                      {service.successRate?.toFixed(2)}%
                      {" "}check success
                    </span>

                    <span>Latest</span>

                  </div>

                </>

              ) : (

                <p className="py-5 text-center text-sm text-zinc-500">
                  No monitoring history available.
                </p>

              )}

            </article>

          ))}

        </section>

        {/* Incident history */}

        <section className="rounded-xl border border-zinc-200 bg-white p-6">

          <h2 className="mb-5 text-lg font-semibold">
            Recent incidents
          </h2>

          {data.incidents.length === 0 ? (

            <p className="py-6 text-center text-sm text-zinc-500">
              No recent incidents recorded.
            </p>

          ) : (

            <div className="divide-y divide-zinc-100">

              {data.incidents.map((incident) => (

                <article
                  key={incident.id}
                  className="flex flex-wrap justify-between gap-4 py-4"
                >

                  <div>

                    <h3 className="font-medium">
                      {incident.monitorName}
                    </h3>

                    <p className="mt-2 text-sm text-zinc-500">
                      Started:{" "}
                      {new Date(
                        incident.startedAt
                      ).toLocaleString("en-IN", {
                        timeZone: "UTC",
                      })} UTC
                    </p>

                    {incident.resolvedAt && (
                      <p className="mt-1 text-sm text-zinc-500">
                        Resolved:{" "}
                        {new Date(
                          incident.resolvedAt
                        ).toLocaleString("en-IN", {
                          timeZone: "UTC",
                        })} UTC
                      </p>
                    )}

                  </div>

                  <span className={`text-sm font-medium capitalize ${
                    incident.status === "open"
                      ? "text-red-600"
                      : "text-emerald-600"
                  }`}>
                    {incident.status}
                  </span>

                </article>

              ))}

            </div>

          )}

        </section>

        <footer className="space-y-2 py-6 text-center text-xs text-zinc-400">

          <p>
            Last updated:{" "}
            {new Date(data.updatedAt)
              .toLocaleString("en-IN", {
                timeZone: "UTC",
              })} UTC
          </p>

          <p>Powered by SitePulse</p>

        </footer>

      </div>

    </main>
  );
}
