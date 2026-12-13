
"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  TriangleAlert,
  CircleCheck,
  Activity,
  Search,
  RefreshCw,
  ArrowUpRight,
  Clock,
} from "lucide-react";

interface IncidentData {
  id: string;
  monitorId: string;
  monitorName: string;

  status: "open" | "resolved";

  cause: string;
  statusCode: number | null;

  startedAt: string;
  detectedAt: string;
  resolvedAt: string | null;

  duration: number | null;
}

interface Props {
  workspaceId: string;

  incidents: IncidentData[];

  summary: {
    total: number;
    open: number;
    resolved: number;
  };
}

function formatDate(value: string) {
  return new Date(value).toLocaleString(
    "en-IN",
    {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );
}

function formatDuration(
  seconds: number | null
) {
  if (seconds === null) {
    return "—";
  }

  const total = Math.max(
    0,
    Math.floor(seconds)
  );

  const days = Math.floor(total / 86400);

  const hours = Math.floor(
    (total % 86400) / 3600
  );

  const minutes = Math.floor(
    (total % 3600) / 60
  );

  const remainingSeconds = total % 60;

  return [
    days > 0 ? `${days}d` : "",
    hours > 0 ? `${hours}h` : "",
    minutes > 0 ? `${minutes}m` : "",
    `${remainingSeconds}s`,
  ]
    .filter(Boolean)
    .join(" ");
}

export function WorkspaceIncidents({
  workspaceId,
  incidents,
  summary,
}: Props) {

  const router = useRouter();

  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState<
    "all" | "open" | "resolved"
  >("all");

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

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return incidents.filter((incident) => {

      const matchesStatus =
        filter === "all" ||
        incident.status === filter;

      const matchesSearch =
        incident.monitorName
          .toLowerCase()
          .includes(query) ||
        incident.cause
          .toLowerCase()
          .includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [incidents, search, filter]);

  const cards = [
    {
      title: "Total incidents",
      value: summary.total,
      icon: Activity,
      color: "text-zinc-700",
    },
    {
      title: "Open incidents",
      value: summary.open,
      icon: TriangleAlert,
      color: "text-red-600",
    },
    {
      title: "Resolved incidents",
      value: summary.resolved,
      icon: CircleCheck,
      color: "text-emerald-600",
    },
  ];

  return (
    <div className="space-y-6">

      {/* Summary cards */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        {cards.map((card) => (

          <article
            key={card.title}
            className="rounded-xl border border-zinc-200 bg-white p-5"
          >

            <div className="flex items-center justify-between">

              <p className="text-sm text-zinc-500">
                {card.title}
              </p>

              <card.icon
                size={20}
                className={card.color}
              />

            </div>

            <p className="mt-4 text-3xl font-semibold">
              {card.value}
            </p>

          </article>

        ))}

      </section>

      {/* Search and filters */}

      <section className="rounded-xl border border-zinc-200 bg-white p-4">

        <div className="flex flex-wrap items-center gap-3">

          <div className="relative min-w-44 flex-1">

            <Search
              size={17}
              className="absolute left-3 top-3 text-zinc-400"
            />

            <input
              value={search}
              aria-label="Search incidents"

              onChange={(event) =>
                setSearch(event.target.value)
              }

              placeholder="Search incidents..."

              className="h-10 w-full rounded-lg border border-zinc-200 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
            />

          </div>

          <select
            value={filter}

            aria-label="Filter incidents"

            onChange={(event) =>
              setFilter(
                event.target.value as
                  "all" | "open" | "resolved"
              )
            }

            className="h-10 rounded-lg border border-zinc-200 bg-white px-4 text-sm"
          >

            <option value="all">
              All incidents
            </option>

            <option value="open">
              Open
            </option>

            <option value="resolved">
              Resolved
            </option>

          </select>

          <button
            type="button"

            aria-label="Refresh incidents"

            onClick={() => router.refresh()}

            className="rounded-lg border border-zinc-200 p-3 hover:bg-zinc-50"
          >

            <RefreshCw size={16} />

          </button>

        </div>

      </section>

      {/* Incident records */}

      <section className="space-y-4">

        {filtered.length === 0 && (

          <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center">

            <CircleCheck className="mx-auto size-10 text-zinc-300" />

            <h3 className="mt-4 font-semibold">
              No incidents found
            </h3>

            <p className="mt-2 text-sm text-zinc-500">
              Incident records will appear when downtime is detected.
            </p>

          </div>

        )}

        {filtered.map((incident) => {

          const isOpen =
            incident.status === "open";

          return (

            <article
              key={incident.id}
              className="rounded-xl border border-zinc-200 bg-white p-5"
            >

              <div className="flex flex-wrap items-start justify-between gap-4">

                <div className="flex items-center gap-4">

                  <div className={`rounded-xl p-3 ${
                    isOpen
                      ? "bg-red-50 text-red-600"
                      : "bg-emerald-50 text-emerald-600"
                  }`}>

                    {isOpen
                      ? <TriangleAlert size={23} />
                      : <CircleCheck size={23} />}

                  </div>

                  <div>

                    <h3 className="font-semibold">
                      {incident.monitorName}
                    </h3>

                    <p className="mt-1 break-all text-sm text-zinc-500">
                      {incident.cause}
                    </p>

                  </div>

                </div>

                <span className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  isOpen
                    ? "bg-red-50 text-red-700"
                    : "bg-emerald-50 text-emerald-700"
                }`}>

                  {isOpen ? "Open" : "Resolved"}

                </span>

              </div>

              <div className="mt-5 grid grid-cols-2 gap-5 border-t border-zinc-100 pt-5 lg:grid-cols-4">

                <div>

                  <p className="text-xs text-zinc-500">
                    Started
                  </p>

                  <p className="mt-2 text-sm font-medium">
                    {formatDate(incident.startedAt)}
                  </p>

                </div>

                <div>

                  <p className="text-xs text-zinc-500">
                    Resolved
                  </p>

                  <p className="mt-2 text-sm font-medium">
                    {incident.resolvedAt
                      ? formatDate(incident.resolvedAt)
                      : "Not resolved"}
                  </p>

                </div>

                <div>

                  <p className="text-xs text-zinc-500">
                    Duration
                  </p>

                  <p className="mt-2 flex items-center gap-2 text-sm font-medium">

                    <Clock size={15} />

                    {isOpen
                      ? "Ongoing"
                      : formatDuration(incident.duration)}

                  </p>

                </div>

                <div>

                  <p className="text-xs text-zinc-500">
                    HTTP status
                  </p>

                  <p className="mt-2 text-sm font-medium">
                    {incident.statusCode ?? "—"}
                  </p>

                </div>

              </div>

              {incident.monitorName !== "Deleted monitor" && (

                <div className="mt-5 flex justify-end">

                  <Link
                    href={`/dashboard/${workspaceId}/monitors/${incident.monitorId}`}

                    className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600"
                  >

                    View monitor

                    <ArrowUpRight size={15} />

                  </Link>

                </div>

              )}

            </article>

          );
        })}

      </section>

      <p className="text-center text-xs text-zinc-500">
        Showing {filtered.length} of the latest{" "}
        {incidents.length} incidents.
      </p>

    </div>
  );
}
