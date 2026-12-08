
import mongoose, { Schema, type Model } from "mongoose";

export type WorkspaceRole =
  | "owner"
  | "admin"
  | "member"
  | "viewer";

export interface IWorkspaceMember {
  workspaceId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  role: WorkspaceRole;
  createdAt: Date;
  updatedAt: Date;
}

const workspaceMemberSchema =
  new Schema<IWorkspaceMember>(
    {
      workspaceId: {
        type: Schema.Types.ObjectId,
        ref: "Workspace",
        required: true,
      },

      userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      role: {
        type: String,
        enum: ["owner", "admin", "member", "viewer"],
        required: true,
        default: "member",
      },
    },
    {
      timestamps: true,
      collection: "workspace_members",
    }
  );

// Prevent duplicate membership.
workspaceMemberSchema.index(
  {
    workspaceId: 1,
    userId: 1,
  },
  {
    unique: true,
  }
);

// Find all workspaces belonging to a user.
workspaceMemberSchema.index({
  userId: 1,
  createdAt: -1,
});

// Allow only one owner membership per workspace.
workspaceMemberSchema.index(
  { workspaceId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      role: "owner",
    },
  }
);

export const WorkspaceMember =
  (mongoose.models.WorkspaceMember as
    Model<IWorkspaceMember> | undefined) ||
  mongoose.model<IWorkspaceMember>(
    "WorkspaceMember",
    workspaceMemberSchema
  );
