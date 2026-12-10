
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import {
  Globe,
  Plus,
  Search,
  RefreshCw,
} from "lucide-react";

import { useRouter } from "next/navigation";

import { MonitorForm } from "./monitor-form";
import { MonitorActions } from "./monitor-actions";
import { MonitorStatus } from "./monitor-status";

import type {
  MonitorData,
  MonitorPermissions,
} from "./monitor.types";

interface MonitorListProps {
  workspaceId: string;
  monitors: MonitorData[];
  permissions: MonitorPermissions;
}

type StatusFilter =
  | "all"
  | "up"
  | "down"
  | "pending"
  | "paused"
  | "failed";

export function MonitorList({
  workspaceId,
  monitors,
  permissions,
}: MonitorListProps) {

  const router = useRouter();

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [formOpen, setFormOpen] =
    useState(false);

  const [selectedMonitor, setSelectedMonitor] =
    useState<MonitorData | undefined>();

  const filteredMonitors = useMemo(() => {

    const query = search.trim().toLowerCase();

    return monitors.filter((monitor) => {

      const matchesSearch =
        monitor.name.toLowerCase().includes(query) ||
        monitor.url.toLowerCase().includes(query);

      const status = !monitor.isActive
        ? "paused"
        : monitor.scheduleStatus === "failed"
          ? "failed"
          : monitor.scheduleStatus === "pending"
            ? "pending"
            : monitor.status;

      const matchesStatus =
        statusFilter === "all" ||
        status === statusFilter;

      return matchesSearch && matchesStatus;
    });

  }, [monitors, search, statusFilter]);

  function closeForm() {
    setFormOpen(false);
    setSelectedMonitor(undefined);
  }

  return (

    <div className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-semibold tracking-tight">
            Monitors
          </h1>

          <p className="mt-2 text-sm text-zinc-500">
            Manage your websites and API monitoring.
          </p>

        </div>

        {permissions.canCreate && (

          <button
            type="button"
            onClick={() => {
              setSelectedMonitor(undefined);
              setFormOpen(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-3 text-sm font-medium text-white"
          >
            <Plus size={17} />
            Add monitor
          </button>

        )}

      </header>

      {/* Search and filter */}

      <section className="flex flex-wrap items-center gap-3">

        <div className="relative min-w-48 flex-1">

          <Search
            size={18}
            className="absolute left-3 top-3 text-zinc-400"
          />

          <input
            aria-label="Search monitors"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search monitors..."
            className="h-11 w-full rounded-lg border border-zinc-200 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
          />

        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(
              event.target.value as StatusFilter
            )
          }
          className="h-11 rounded-lg border border-zinc-200 bg-white px-3 text-sm"
        >
          <option value="all">All statuses</option>
          <option value="up">Up</option>
          <option value="down">Down</option>
          <option value="pending">Pending</option>
          <option value="paused">Paused</option>
          <option value="failed">Scheduling failed</option>
        </select>

        <button
          type="button"
          title="Refresh monitors"
          aria-label="Refresh monitors"
          onClick={() => router.refresh()}
          className="rounded-lg border border-zinc-200 p-3 hover:bg-zinc-50"
        >
          <RefreshCw size={17} />
        </button>

      </section>

      <p className="text-sm text-zinc-500">
        Showing {filteredMonitors.length} of{" "}
        {monitors.length} monitors
      </p>

      {/* Empty state */}

      {filteredMonitors.length === 0 && (

        <div className="flex flex-col items-center rounded-xl border border-dashed border-zinc-200 px-6 py-20 text-center">

          <div className="rounded-xl bg-zinc-100 p-4">
            <Globe className="size-8 text-zinc-400" />
          </div>

          <h2 className="mt-4 font-semibold">
            No monitors found
          </h2>

          <p className="mt-2 text-sm text-zinc-500">
            {monitors.length === 0
              ? "Create your first monitor to get started."
              : "Try changing your search or filter."}
          </p>

          {monitors.length === 0 &&
            permissions.canCreate && (

              <button
                type="button"
                onClick={() => {
                  setSelectedMonitor(undefined);
                  setFormOpen(true);
                }}
                className="mt-5 rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white"
              >
                Create monitor
              </button>

            )}

        </div>

      )}

      {/* Monitor cards */}

      <div className="space-y-3">

        {filteredMonitors.map((monitor) => (

          <article
            key={monitor.id}
            className="rounded-xl border border-zinc-200 bg-white p-5"
          >

            <div className="flex flex-wrap items-center justify-between gap-4">

              <div className="flex min-w-0 items-center gap-3">

                <div className="shrink-0 rounded-lg bg-zinc-100 p-3">
                  <Globe
                    size={22}
                    className="text-zinc-600"
                  />
                </div>

                <div className="min-w-0">

                  <Link
                    href={`/dashboard/${workspaceId}/monitors/${monitor.id}`}
                    className="font-semibold transition-colors hover:text-emerald-600 hover:underline"
                  >
                    {monitor.name}
                  </Link>

                  <p className="max-w-xs truncate text-sm text-zinc-500">
                    {monitor.url}
                  </p>

                </div>

              </div>

              <div className="flex flex-wrap items-center gap-3">

                <MonitorStatus monitor={monitor} />

                <MonitorActions
                  workspaceId={workspaceId}
                  monitor={monitor}
                  permissions={permissions}
                  onEdit={() => {
                    setSelectedMonitor(monitor);
                    setFormOpen(true);
                  }}
                />

              </div>

            </div>

            <div className="mt-5 grid grid-cols-2 gap-5 border-t border-zinc-100 pt-4 md:grid-cols-4">

              <div>

                <p className="text-xs text-zinc-500">
                  Response time
                </p>

                <p className="mt-1 text-sm font-medium">
                  {monitor.lastResponseTime == null
                    ? "—"
                    : `${monitor.lastResponseTime} ms`}
                </p>

              </div>

              <div>

                <p className="text-xs text-zinc-500">
                  HTTP status
                </p>

                <p className="mt-1 text-sm font-medium">
                  {monitor.lastStatusCode ?? "—"}
                </p>

              </div>

              <div>

                <p className="text-xs text-zinc-500">
                  Check interval
                </p>

                <p className="mt-1 text-sm font-medium">
                  {monitor.interval / 60} min
                </p>

              </div>

              <div>

                <p className="text-xs text-zinc-500">
                  Last checked
                </p>

                <p className="mt-1 text-sm font-medium">
                  {monitor.lastCheckedAt
                    ? new Date(
                      monitor.lastCheckedAt
                    ).toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                    })
                    : "Not checked yet"}
                </p>

              </div>

            </div>

          </article>

        ))}

      </div>

      {formOpen && (

        <MonitorForm
          key={selectedMonitor?.id ?? "new-monitor"}
          workspaceId={workspaceId}
          monitor={selectedMonitor}
          onClose={closeForm}
        />

      )}

    </div>
  );
}
