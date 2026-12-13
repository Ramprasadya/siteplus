import {
  PERMISSIONS,
} from "@sitepulse/database";

import {
  requireWorkspace,
} from "../../../../lib/auth/require-workspace";

import {
  getWorkspaceIncidents,
} from "../../../../lib/monitors/workspace-incidents.service";

import {
  WorkspaceIncidents,
} from "../../../../components/dashboard/workspace-incidents";

interface Props {
  params: Promise<{
    workspaceId: string;
  }>;
}

export default async function IncidentsPage({
  params,
}: Props) {

  const { workspaceId } = await params;

  const access = await requireWorkspace(
    workspaceId,
    PERMISSIONS.INCIDENT_VIEW
  );

  const data = await getWorkspaceIncidents(
    access.workspaceId
  );

  return (
    <div className="space-y-6">

      <header>

        <h1 className="text-3xl font-semibold tracking-tight">
          Incidents
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          Track downtime and recovery across your workspace.
        </p>

      </header>

      <WorkspaceIncidents
        workspaceId={access.workspaceId}
        incidents={data.incidents}
        summary={data.summary}
      />

    </div>
  );
}