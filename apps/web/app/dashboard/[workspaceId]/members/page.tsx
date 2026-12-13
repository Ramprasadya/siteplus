import {
  PERMISSIONS,
} from "@sitepulse/database";

import {
  requireWorkspace,
} from "../../../../lib/auth/require-workspace";

import {
  getWorkspaceMembers,
} from "../../../../lib/auth/workspace-management.service";

import {
  WorkspaceMembers,
} from "../../../../components/dashboard/workspace-members";

interface Props {
  params: Promise<{
    workspaceId: string;
  }>;
}

export default async function MembersPage({
  params,
}: Props) {
  const { workspaceId } = await params;

  const access = await requireWorkspace(
    workspaceId,
    PERMISSIONS.MEMBER_VIEW
  );

  const members = await getWorkspaceMembers(
    access.workspaceId
  );

  const canManage =
    access.role === "owner" &&
    access.workspace.type === "team";

  return (
    <div className="space-y-6">

      <header>

        <h1 className="text-3xl font-semibold tracking-tight">
          Team members
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          Manage workspace membership and permissions.
        </p>

      </header>

      <WorkspaceMembers
        workspaceId={access.workspaceId}
        workspaceType={access.workspace.type}
        canManage={canManage}
        members={members}
      />

    </div>
  );
}