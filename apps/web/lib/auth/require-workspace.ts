import "server-only";

import { notFound } from "next/navigation";

import {
  getWorkspaceAccess,
  hasPermission,
  PERMISSIONS,
  type Permission,
  type WorkspaceAccess,
} from "@sitepulse/database";

import { requireUser } from "./require-user";

export async function requireWorkspace(
  workspaceId: string,
  permission: Permission = PERMISSIONS.WORKSPACE_VIEW
): Promise<WorkspaceAccess> {

  const user = await requireUser();

  const access = await getWorkspaceAccess(
    user.id,
    workspaceId
  );

  if (!access) {
    notFound();
  }

  if (!hasPermission(access.role, permission)) {
    notFound();
  }

  return access;
}