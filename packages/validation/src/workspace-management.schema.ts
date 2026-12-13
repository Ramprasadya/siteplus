import { z } from "zod";

export const assignableRoleSchema = z.enum([
  "admin",
  "member",
  "viewer",
]);

export const addWorkspaceMemberSchema = z.object({
  email: z.string()
    .trim()
    .email()
    .max(254)
    .toLowerCase(),

  role: assignableRoleSchema,
}).strict();

export const updateWorkspaceMemberSchema = z.object({
  role: assignableRoleSchema,
}).strict();

export const updateWorkspaceSettingsSchema = z.object({
  name: z.string()
    .trim()
    .min(2)
    .max(100),
}).strict();