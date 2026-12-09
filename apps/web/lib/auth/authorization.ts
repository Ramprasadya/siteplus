
import "server-only";

import {
  getWorkspaceAccess,
  hasPermission,
  isValidObjectId,
  type Permission,
  type WorkspaceAccess,
} from "@sitepulse/database";

import { getApiUser } from "./get-api-user";

import {
  AuthorizationError,
} from "./authorization-error";

export async function requireWorkspaceAccess(
  workspaceId: string
): Promise<WorkspaceAccess> {

  // 1. Verify authentication.
  const user = await getApiUser();

  if (!user) {
    throw new AuthorizationError(
      401,
      "Unauthorized"
    );
  }

  // 2. Validate the requested workspace ID.
  if (!isValidObjectId(workspaceId)) {
    throw new AuthorizationError(
      400,
      "Invalid workspace ID"
    );
  }

  // 3. Verify workspace membership.
  const access = await getWorkspaceAccess(
    user.id,
    workspaceId
  );

  if (!access) {
    throw new AuthorizationError(
      404,
      "Workspace not found"
    );
  }

  return access;
}

export async function requireWorkspacePermission(
  workspaceId: string,
  permission: Permission
): Promise<WorkspaceAccess> {

  const access = await requireWorkspaceAccess(
    workspaceId
  );

  // 4. Verify permission.
  if (!hasPermission(access.role, permission)) {
    throw new AuthorizationError(
      403,
      "Insufficient permissions"
    );
  }

  return access;
}
