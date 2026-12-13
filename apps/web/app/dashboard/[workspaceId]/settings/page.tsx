import { notFound } from "next/navigation";

import {
  Workspace,
  PERMISSIONS,
  hasPermission,
} from "@sitepulse/database";

import {
  requireWorkspace,
} from "../../../../lib/auth/require-workspace";

import {
  WorkspaceSettings,
} from "../../../../components/dashboard/workspace-settings";

interface Props {
  params: Promise<{
    workspaceId: string;
  }>;
}

export default async function SettingsPage({
  params,
}: Props) {

  const { workspaceId } = await params;

  const access = await requireWorkspace(
    workspaceId,
    PERMISSIONS.WORKSPACE_VIEW
  );

  const workspace = await Workspace.findById(
    access.workspaceId
  ).lean();

  if (!workspace) {
    notFound();
  }

  const canEdit = hasPermission(
    access.role,
    PERMISSIONS.WORKSPACE_UPDATE
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      <header>

        <h1 className="text-3xl font-semibold tracking-tight">
          Settings
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          Manage your workspace preferences.
        </p>

      </header>

      <WorkspaceSettings
        key={workspace._id.toString()}

        workspace={{
          id: workspace._id.toString(),
          name: workspace.name,
          slug: workspace.slug,
          type: workspace.type,
          createdAt:
            workspace.createdAt.toISOString(),
        }}

        canEdit={canEdit}
      />

    </div>
  );
}