
import {
  Globe,
  CircleCheck,
  CircleX,
  PauseCircle,
} from "lucide-react";

import Link from "next/link";

import {
  Monitor,
  PERMISSIONS,
} from "@sitepulse/database";

import {
  requireWorkspace,
} from "../../../lib/auth/require-workspace";

import {
  StatCard,
} from "../../../components/dashboard/stat-card";

interface DashboardPageProps {
  params: Promise<{
    workspaceId: string;
  }>;
}

export default async function WorkspaceDashboard({
  params,
}: DashboardPageProps) {

  const { workspaceId } = await params;

  const access = await requireWorkspace(
    workspaceId,
    PERMISSIONS.MONITOR_VIEW
  );

  const filter = {
    workspaceId: access.workspaceId,
  };

  const [total, up, down, paused, pending] =
    await Promise.all([

      Monitor.countDocuments(filter),

      Monitor.countDocuments({
        ...filter,
        isActive: true,
        status: "up",
      }),

      Monitor.countDocuments({
        ...filter,
        isActive: true,
        status: "down",
      }),

      Monitor.countDocuments({
        ...filter,
        isActive: false,
      }),

      Monitor.countDocuments({
        ...filter,
        isActive: true,
        status: "pending",
      }),
    ]);

  return (
    <div className="space-y-8">

      <header>

        <p className="text-sm text-zinc-500">
          {access.workspace.name} / Overview
        </p>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Overview
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          Monitor the health of your websites and APIs.
        </p>

      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total monitors"
          value={total}
          description={`${pending} pending checks`}
          icon={Globe}
        />

        <StatCard
          title="Operational"
          value={up}
          description="Active monitors currently up"
          icon={CircleCheck}
          variant="success"
        />

        <StatCard
          title="Down"
          value={down}
          description="Active monitors currently down"
          icon={CircleX}
          variant="danger"
        />

        <StatCard
          title="Paused"
          value={paused}
          description="Monitoring disabled"
          icon={PauseCircle}
        />

      </section>

      <section className="rounded-xl border border-zinc-200 p-6">

        <div className="flex items-center justify-between">

          <h2 className="text-lg font-semibold">
            Your monitors
          </h2>

          <Link
            href={`/dashboard/${access.workspaceId}/monitors`}
            className="text-sm font-medium text-emerald-600 hover:underline"
          >
            View all
          </Link>

        </div>

        {total === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">

            <div className="rounded-xl bg-zinc-100 p-4">
              <Globe className="size-8 text-zinc-400" />
            </div>

            <h3 className="mt-4 font-semibold">
              No monitors yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-zinc-500">
              Your workspace is ready. Website monitoring
              will be available once the monitor creation
              feature is implemented.
            </p>

          </div>
        ) : (
          <p className="mt-6 text-sm text-zinc-500">
            You have {total} monitors in this workspace.
          </p>
        )}

      </section>

    </div>
  );
}
