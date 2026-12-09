
import { Globe } from "lucide-react";

import {
  Monitor,
  PERMISSIONS,
} from "@sitepulse/database";

import {
  requireWorkspace,
} from "../../../../lib/auth/require-workspace";

interface MonitorsPageProps {
  params: Promise<{
    workspaceId: string;
  }>;
}

export default async function MonitorsPage({
  params,
}: MonitorsPageProps) {

  const { workspaceId } = await params;

  const access = await requireWorkspace(
    workspaceId,
    PERMISSIONS.MONITOR_VIEW
  );

  const monitors = await Monitor.find({
    workspaceId: access.workspaceId,
  })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return (
    <div>

      <h1 className="text-3xl font-semibold tracking-tight">
        Monitors
      </h1>

      <p className="mt-2 text-sm text-zinc-500">
        Manage your website and API monitoring.
      </p>

      <div className="mt-8 overflow-hidden rounded-xl border border-zinc-200">

        {monitors.length === 0 ? (
          <div className="flex flex-col items-center p-16 text-center">

            <Globe className="size-10 text-zinc-400" />

            <h2 className="mt-4 font-semibold">
              No monitors found
            </h2>

            <p className="mt-2 text-sm text-zinc-500">
              Monitors created in this workspace will appear here.
            </p>

          </div>
        ) : (

          <div className="overflow-x-auto">

            <table className="w-full whitespace-nowrap text-left text-sm">

              <thead className="border-b bg-zinc-50 text-zinc-500">

                <tr>
                  <th className="p-4 font-medium">Monitor</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Response time</th>
                  <th className="p-4 font-medium">Interval</th>
                </tr>

              </thead>

              <tbody className="divide-y divide-zinc-200">

                {monitors.map((monitor) => (

                  <tr key={monitor._id.toString()}>

                    <td className="p-4">

                      <p className="font-medium">
                        {monitor.name}
                      </p>

                      <p className="mt-1 text-xs text-zinc-500">
                        {monitor.url}
                      </p>

                    </td>

                    <td className="p-4">

                      <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                        !monitor.isActive
                          ? "bg-zinc-100 text-zinc-600"
                          : monitor.status === "up"
                            ? "bg-emerald-50 text-emerald-700"
                            : monitor.status === "down"
                              ? "bg-red-50 text-red-700"
                              : "bg-amber-50 text-amber-700"
                      }`}>
                        {!monitor.isActive
                          ? "Paused"
                          : monitor.status}
                      </span>

                    </td>

                    <td className="p-4">
                      {monitor.lastResponseTime == null
                        ? "—"
                        : `${monitor.lastResponseTime} ms`}
                    </td>

                    <td className="p-4">
                      {monitor.interval / 60} min
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </div>
  );
}
