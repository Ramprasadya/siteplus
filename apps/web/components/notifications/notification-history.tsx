
"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import {
  Mail,
  Search,
  RefreshCw,
  CircleCheck,
  CircleAlert,
  Clock,
  Inbox,
} from "lucide-react";

import type {
  NotificationData,
  NotificationStatus,
  NotificationSummary,
} from "./notification.types";

interface NotificationHistoryProps {
  notifications: NotificationData[];
  summary: NotificationSummary;
}

const statusStyles: Record<
  NotificationStatus,
  string
> = {
  pending: "bg-amber-50 text-amber-700",

  queued: "bg-blue-50 text-blue-700",

  processing: "bg-violet-50 text-violet-700",

  sent: "bg-emerald-50 text-emerald-700",

  failed: "bg-red-50 text-red-700",
};

export function NotificationHistory({
  notifications,
  summary,
}: NotificationHistoryProps) {

  const router = useRouter();

  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState<
    NotificationStatus | "all"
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

    return notifications.filter((item) => {
      const matchesSearch =
        item.monitorName
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        filter === "all" ||
        item.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [notifications, search, filter]);

  const cards = [
    {
      title: "Total notifications",
      value: summary.total,
      icon: Mail,
      color: "text-zinc-600",
    },
    {
      title: "Sent",
      value: summary.sent,
      icon: CircleCheck,
      color: "text-emerald-600",
    },
    {
      title: "Pending delivery",
      value: summary.pending,
      icon: Clock,
      color: "text-amber-600",
    },
    {
      title: "Failed",
      value: summary.failed,
      icon: CircleAlert,
      color: "text-red-600",
    },
  ];

  return (
    <div className="space-y-5">

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.title}
              className="rounded-xl border border-zinc-200 bg-white p-5"
            >

              <div className="flex items-center justify-between gap-2">

                <p className="text-sm text-zinc-500">
                  {card.title}
                </p>

                <Icon
                  size={18}
                  className={card.color}
                />

              </div>

              <p className="mt-3 text-3xl font-semibold">
                {card.value}
              </p>

            </article>
          );
        })}

      </section>

      <section className="rounded-xl border border-zinc-200 bg-white">

        <header className="space-y-4 p-5">

          <h2 className="text-lg font-semibold">
            Delivery history
          </h2>

          <div className="flex flex-wrap gap-3">

            <div className="relative min-w-40 flex-1">

              <Search
                size={17}
                className="absolute left-3 top-3 text-zinc-400"
              />

              <input
                aria-label="Search notifications"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search by monitor..."
                className="h-10 w-full rounded-lg border border-zinc-200 pl-10 pr-3 text-sm outline-none"
              />

            </div>

            <select
              aria-label="Filter notification status"
              value={filter}
              onChange={(event) =>
                setFilter(
                  event.target.value as
                    NotificationStatus | "all"
                )
              }
              className="rounded-lg border border-zinc-200 bg-white px-3 text-sm"
            >
              <option value="all">All statuses</option>
              <option value="sent">Sent</option>
              <option value="pending">Pending</option>
              <option value="queued">Queued</option>
              <option value="processing">Processing</option>
              <option value="failed">Failed</option>
            </select>

            <button
              type="button"
              aria-label="Refresh notifications"
              onClick={() => router.refresh()}
              className="rounded-lg border border-zinc-200 p-3 hover:bg-zinc-50"
            >
              <RefreshCw size={16} />
            </button>

          </div>

        </header>

        {filtered.length === 0 ? (

          <div className="flex flex-col items-center px-5 py-16 text-center">

            <Inbox className="size-10 text-zinc-300" />

            <h3 className="mt-4 font-medium">
              No notifications found
            </h3>

            <p className="mt-2 text-sm text-zinc-500">
              Incident notifications will appear here.
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full whitespace-nowrap text-left text-sm">

              <thead className="border-y border-zinc-100 bg-zinc-50 text-zinc-500">

                <tr>
                  <th className="p-4 font-medium">Event</th>
                  <th className="p-4 font-medium">Recipient</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Attempts</th>
                  <th className="p-4 font-medium">Created</th>
                </tr>

              </thead>

              <tbody className="divide-y divide-zinc-100">

                {filtered.map((item) => (

                  <tr
                    key={item.id}
                    className="hover:bg-zinc-50"
                  >

                    <td className="p-4">

                      <div className="flex items-center gap-3">

                        {item.event === "incident.opened" ? (
                          <CircleAlert
                            size={20}
                            className="text-red-500"
                          />
                        ) : (
                          <CircleCheck
                            size={20}
                            className="text-emerald-500"
                          />
                        )}

                        <div>

                          <p className="font-medium">
                            {item.event === "incident.opened"
                              ? "Website is down"
                              : "Website recovered"}
                          </p>

                          <p className="mt-1 text-xs text-zinc-500">
                            {item.monitorName}
                          </p>

                        </div>

                      </div>

                    </td>

                    <td className="p-4 text-zinc-600">
                      {item.recipient}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[item.status]}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="p-4">
                      {item.attempts}
                    </td>

                    <td className="p-4 text-zinc-500">
                      {new Date(item.createdAt)
                        .toLocaleString("en-IN", {
                          timeZone: "Asia/Kolkata",
                        })}
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

        )}

        <footer className="border-t border-zinc-100 p-4 text-xs text-zinc-500">
          Showing {filtered.length} of the latest{" "}
          {notifications.length} notifications.
        </footer>

      </section>

    </div>
  );
}
