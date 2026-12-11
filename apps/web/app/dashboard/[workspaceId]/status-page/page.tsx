
import { notFound } from "next/navigation";

import {
  Workspace,
  Monitor,
  PERMISSIONS,
} from "@sitepulse/database";

import {
  requireWorkspace,
} from "../../../../lib/auth/require-workspace";

import {
  StatusPageSettings,
} from "../../../../components/status-page/status-page-settings";

interface StatusPageDashboardProps {
  params: Promise<{
    workspaceId: string;
  }>;
}

export default async function StatusPageDashboard({
  params,
}: StatusPageDashboardProps) {

  const { workspaceId } = await params;

  const access = await requireWorkspace(
    workspaceId,
    PERMISSIONS.WORKSPACE_UPDATE
  );

  const [workspace, monitors] =
    await Promise.all([

      Workspace.findById(
        access.workspaceId
      ).lean(),

      Monitor.find({
        workspaceId: access.workspaceId,
      })
        .select("name isPublic")
        .sort({ createdAt: -1 })
        .lean(),

    ]);

  if (!workspace) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      <header>

        <h1 className="text-3xl font-semibold tracking-tight">
          Status page
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          Publish your website availability to customers.
        </p>

      </header>

      <StatusPageSettings
        key={access.workspaceId}

        workspaceId={access.workspaceId}

        slug={workspace.slug}

        initialSettings={{
          enabled:
            workspace.statusPage?.enabled ?? false,

          title:
            workspace.statusPage?.title ??
            "System Status",

          description:
            workspace.statusPage?.description ??
            "Live service availability",
        }}

        monitors={monitors.map((monitor) => ({
          id: monitor._id.toString(),
          name: monitor.name,
          isPublic: monitor.isPublic ?? false,
        }))}
      />

    </div>
  );
}
