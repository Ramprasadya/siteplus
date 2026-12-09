
import type { ReactNode } from "react";

import { signOut } from "../../../auth";

import {
  getUserWorkspaces,
} from "@sitepulse/database";

import {
  requireUser,
} from "../../../lib/auth/require-user";

import {
  requireWorkspace,
} from "../../../lib/auth/require-workspace";

import {
  DashboardShell,
} from "../../../components/dashboard/dashboard-shell";

interface WorkspaceLayoutProps {
  children: ReactNode;

  params: Promise<{
    workspaceId: string;
  }>;
}

export default async function WorkspaceLayout({
  children,
  params,
}: WorkspaceLayoutProps) {

  const { workspaceId } = await params;

  const user = await requireUser();

  const access = await requireWorkspace(workspaceId);

  const workspaces = await getUserWorkspaces(
    user.id
  );

  async function logoutAction(): Promise<void> {
    "use server";

    await signOut({
      redirectTo: "/login",
    });
  }

  return (
    <DashboardShell
      key={access.workspaceId}
      workspaceId={access.workspaceId}
      workspaces={workspaces}
      user={{
        name: user.name,
        email: user.email,
      }}
      logoutAction={logoutAction}
    >
      {children}
    </DashboardShell>
  );
}
