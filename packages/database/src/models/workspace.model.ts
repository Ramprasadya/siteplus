
import mongoose, { Schema, type Model } from "mongoose";

export type WorkspaceType = "personal" | "team";

export interface IWorkspace {
  name: string;
  slug: string;
  ownerId: mongoose.Types.ObjectId;
  type: WorkspaceType;
  createdAt: Date;
  updatedAt: Date;
}

const workspaceSchema = new Schema<IWorkspace>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: ["personal", "team"],
      default: "team",
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "workspaces",
  }
);

workspaceSchema.index({
  ownerId: 1,
  createdAt: -1,
});

// Each user can have only one personal workspace.
workspaceSchema.index(
  { ownerId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      type: "personal",
    },
  }
);

export const Workspace =
  (mongoose.models.Workspace as
    Model<IWorkspace> | undefined) ||
  mongoose.model<IWorkspace>(
    "Workspace",
    workspaceSchema
  );
