
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

import { connectDB } from "../connection";

import {
  Workspace,
  type WorkspaceType,
} from "../models/workspace.model";

import {
  WorkspaceMember,
} from "../models/workspace-member.model";

interface CreateWorkspaceInput {
  name: string;
  userId: string;
  type?: WorkspaceType;
}

function generateSlug(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return `${base || "workspace"}-${randomUUID()}`;
}

export async function createWorkspace({
  name,
  userId,
  type = "team",
}: CreateWorkspaceInput) {

  await connectDB();

  await Promise.all([
    Workspace.init(),
    WorkspaceMember.init(),
  ]);

  const ownerId = new mongoose.Types.ObjectId(userId);

  return Workspace.db.transaction(async (session) => {

    const workspace = new Workspace({
      name,
      slug: generateSlug(name),
      ownerId,
      type,
    });

    await workspace.save({ session });

    const membership = new WorkspaceMember({
      workspaceId: workspace._id,
      userId: ownerId,
      role: "owner",
    });

    await membership.save({ session });

    return {
      id: workspace._id.toString(),
      name: workspace.name,
      slug: workspace.slug,
      type: workspace.type,
      role: membership.role,
      createdAt: workspace.createdAt,
    };
  });
}



export async function ensurePersonalWorkspace(
  userId: string
) {
  await connectDB();

  const ownerId = new mongoose.Types.ObjectId(userId);

  const existing = await Workspace.findOne({
    ownerId,
    type: "personal",
  }).lean();

  if (existing) {
    return {
      id: existing._id.toString(),
      name: existing.name,
      slug: existing.slug,
      type: existing.type,
    };
  }

  try {
    return await createWorkspace({
      name: "Personal Workspace",
      userId,
      type: "personal",
    });

  } catch (error) {

    // Handle simultaneous dashboard requests.
    if ((error as { code?: number }).code === 11000) {

      const workspace = await Workspace.findOne({
        ownerId,
        type: "personal",
      }).lean();

      if (workspace) {
        return {
          id: workspace._id.toString(),
          name: workspace.name,
          slug: workspace.slug,
          type: workspace.type,
        };
      }
    }

    throw error;
  }
}


export async function getUserWorkspaces(
  userId: string
) {
  await connectDB();

  const objectId = new mongoose.Types.ObjectId(userId);

  const memberships = await WorkspaceMember.find({
    userId: objectId,
  }).lean();

  const workspaces = await Workspace.find({
    _id: {
      $in: memberships.map(
        (member) => member.workspaceId
      ),
    },
  })
    .sort({ createdAt: 1 })
    .lean();

  const roles = new Map(
    memberships.map((member) => [
      member.workspaceId.toString(),
      member.role,
    ])
  );

  return workspaces.map((workspace) => ({
    id: workspace._id.toString(),
    name: workspace.name,
    slug: workspace.slug,
    type: workspace.type,
    role: roles.get(workspace._id.toString())!,
    createdAt: workspace.createdAt,
  }));
}