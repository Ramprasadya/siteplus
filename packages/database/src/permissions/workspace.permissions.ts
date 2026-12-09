
import type {
  WorkspaceRole,
} from "../models/workspace-member.model";

export const PERMISSIONS = {
  WORKSPACE_VIEW: "workspace:view",
  WORKSPACE_UPDATE: "workspace:update",
  WORKSPACE_DELETE: "workspace:delete",

  MONITOR_VIEW: "monitor:view",
  MONITOR_CREATE: "monitor:create",
  MONITOR_UPDATE: "monitor:update",
  MONITOR_DELETE: "monitor:delete",

  ANALYTICS_VIEW: "analytics:view",
  INCIDENT_VIEW: "incident:view",

  MEMBER_VIEW: "member:view",
  MEMBER_INVITE: "member:invite",
  MEMBER_REMOVE: "member:remove",
  MEMBER_UPDATE_ROLE: "member:update-role",

  BILLING_MANAGE: "billing:manage",
} as const;

export type Permission =
  (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const VIEWER_PERMISSIONS: Permission[] = [
  PERMISSIONS.WORKSPACE_VIEW,
  PERMISSIONS.MONITOR_VIEW,
  PERMISSIONS.ANALYTICS_VIEW,
  PERMISSIONS.INCIDENT_VIEW,
  PERMISSIONS.MEMBER_VIEW,
];

const MEMBER_PERMISSIONS: Permission[] = [
  ...VIEWER_PERMISSIONS,

  PERMISSIONS.MONITOR_CREATE,
  PERMISSIONS.MONITOR_UPDATE,
];

const ADMIN_PERMISSIONS: Permission[] = [
  ...MEMBER_PERMISSIONS,

  PERMISSIONS.WORKSPACE_UPDATE,
  PERMISSIONS.MONITOR_DELETE,
  PERMISSIONS.MEMBER_INVITE,
];

export const ROLE_PERMISSIONS: Record<
  WorkspaceRole,
  readonly Permission[]
> = {
  owner: Object.values(PERMISSIONS),

  admin: ADMIN_PERMISSIONS,

  member: MEMBER_PERMISSIONS,

  viewer: VIEWER_PERMISSIONS,
};

export function hasPermission(
  role: WorkspaceRole,
  permission: Permission
): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission)
    ?? false;
}
