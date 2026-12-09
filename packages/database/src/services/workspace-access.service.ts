
import mongoose from "mongoose";

import { connectDB } from "../connection";

import {
  Workspace,
  type WorkspaceType,
} from "../models/workspace.model";

import {
  WorkspaceMember,
  type WorkspaceRole,
} from "../models/workspace-member.model";

export interface WorkspaceAccess {
  userId: string;
  workspaceId: string;
  role: WorkspaceRole;

  workspace: {
    id: string;
    name: string;
    slug: string;
    type: WorkspaceType;
    ownerId: string;
  };
}

export function isValidObjectId(id: string): boolean {
  return /^[a-fA-F0-9]{24}$/.test(id);
}

export async function getWorkspaceAccess(
  userId: string,
  workspaceId: string
): Promise<WorkspaceAccess | null> {

  if (
    !isValidObjectId(userId) ||
    !isValidObjectId(workspaceId)
  ) {
    return null;
  }

  await connectDB();

  const membership = await WorkspaceMember.findOne({
    userId: new mongoose.Types.ObjectId(userId),

    workspaceId: new mongoose.Types.ObjectId(
      workspaceId
    ),
  }).lean();

  if (!membership) {
    return null;
  }

  const workspace = await Workspace.findById(
    membership.workspaceId
  ).lean();

  if (!workspace) {
    return null;
  }

  return {
    userId,
    workspaceId: workspace._id.toString(),
    role: membership.role,

    workspace: {
      id: workspace._id.toString(),
      name: workspace.name,
      slug: workspace.slug,
      type: workspace.type,
      ownerId: workspace.ownerId.toString(),
    },
  };
}
