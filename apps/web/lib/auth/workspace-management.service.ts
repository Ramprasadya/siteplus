
import "server-only";

import {
  connectDB,
  Workspace,
  WorkspaceMember,
  User,
} from "@sitepulse/database";

type AssignableRole =
  | "admin"
  | "member"
  | "viewer";

export class WorkspaceManagementError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "WorkspaceManagementError";
  }
}

function validateId(id: string) {
  if (!/^[a-fA-F0-9]{24}$/.test(id)) {
    throw new WorkspaceManagementError(
      400,
      "Invalid ID"
    );
  }
}

async function requireTeamOwner(
  workspaceId: string,
  actorId: string
) {
  await connectDB();

  const workspace = await Workspace.findOne({
    _id: workspaceId,
    ownerId: actorId,
  });

  if (!workspace) {
    throw new WorkspaceManagementError(
      403,
      "Only the workspace owner can manage members"
    );
  }

  if (workspace.type !== "team") {
    throw new WorkspaceManagementError(
      400,
      "Members can only be managed in team workspaces"
    );
  }

  return workspace;
}

export async function getWorkspaceMembers(
  workspaceId: string
) {
  await connectDB();

  const members = await WorkspaceMember.find({
    workspaceId,
  })
    .sort({ createdAt: 1 })
    .lean();

  const users = await User.find({
    _id: {
      $in: members.map(
        (member) => member.userId
      ),
    },
  })
    .select("name email image isActive")
    .lean();

  const userMap = new Map(
    users.map((user) => [
      user._id.toString(),
      user,
    ])
  );

  return members.map((member) => {
    const user = userMap.get(
      member.userId.toString()
    );

    return {
      id: member._id.toString(),

      userId: member.userId.toString(),

      name: user?.name ?? "Unknown user",

      email: user?.email ?? "",

      image: user?.image ?? null,

      isActive: user?.isActive ?? false,

      role: member.role,

      joinedAt:
        member.createdAt.toISOString(),
    };
  });
}

export async function addWorkspaceMember(
  workspaceId: string,
  actorId: string,
  email: string,
  role: AssignableRole
) {
  const workspace = await requireTeamOwner(
    workspaceId,
    actorId
  );

  const user = await User.findOne({
    email: email.trim().toLowerCase(),
    isActive: true,
  }).select("_id");

  if (!user) {
    throw new WorkspaceManagementError(
      404,
      "No active registered user found with this email"
    );
  }

  if (
    user._id.toString() ===
    workspace.ownerId.toString()
  ) {
    throw new WorkspaceManagementError(
      409,
      "This user is already the workspace owner"
    );
  }

  try {
    const member = await WorkspaceMember.create({
      workspaceId,
      userId: user._id,
      role,
    });

    return {
      id: member._id.toString(),
      role: member.role,
    };

  } catch (error) {

    if (
      (error as { code?: number }).code === 11000
    ) {
      throw new WorkspaceManagementError(
        409,
        "This user is already a workspace member"
      );
    }

    throw error;
  }
}

export async function updateWorkspaceMember(
  workspaceId: string,
  actorId: string,
  memberId: string,
  role: AssignableRole
) {
  validateId(memberId);

  const workspace = await requireTeamOwner(
    workspaceId,
    actorId
  );

  const member =
    await WorkspaceMember.findOneAndUpdate(
      {
        _id: memberId,
        workspaceId,

        role: { $ne: "owner" },

        userId: {
          $ne: workspace.ownerId,
        },
      },
      {
        $set: { role },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

  if (!member) {
    throw new WorkspaceManagementError(
      404,
      "Editable member not found"
    );
  }

  return {
    id: member._id.toString(),
    role: member.role,
  };
}

export async function removeWorkspaceMember(
  workspaceId: string,
  actorId: string,
  memberId: string
) {
  validateId(memberId);

  const workspace = await requireTeamOwner(
    workspaceId,
    actorId
  );

  const result = await WorkspaceMember.deleteOne({
    _id: memberId,
    workspaceId,

    role: { $ne: "owner" },

    userId: {
      $ne: workspace.ownerId,
    },
  });

  if (result.deletedCount === 0) {
    throw new WorkspaceManagementError(
      404,
      "Removable member not found"
    );
  }

  return {
    removed: true,
  };
}

export async function updateWorkspaceName(
  workspaceId: string,
  name: string
) {
  await connectDB();

  const workspace =
    await Workspace.findByIdAndUpdate(
      workspaceId,
      {
        $set: {
          name: name.trim(),
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
        strict: "throw",
      }
    );

  if (!workspace) {
    throw new WorkspaceManagementError(
      404,
      "Workspace not found"
    );
  }

  return {
    id: workspace._id.toString(),
    name: workspace.name,
    slug: workspace.slug,
    type: workspace.type,
  };
}
