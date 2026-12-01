
import mongoose, { Schema, type Model } from "mongoose";

export interface IIncident {
  monitorId: mongoose.Types.ObjectId;
  workspaceId: mongoose.Types.ObjectId;

  status: "open" | "resolved";

  cause: string;
  statusCode: number | null;

  startedAt: Date;
  detectedAt: Date;
  resolvedAt: Date | null;

  duration: number | null;

  createdAt: Date;
  updatedAt: Date;
}

const incidentSchema = new Schema<IIncident>(
  {
    monitorId: {
      type: Schema.Types.ObjectId,
      ref: "Monitor",
      required: true,
    },

    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    status: {
      type: String,
      enum: ["open", "resolved"],
      default: "open",
    },

    cause: {
      type: String,
      required: true,
    },

    statusCode: {
      type: Number,
      default: null,
    },

    startedAt: {
      type: Date,
      required: true,
    },

    detectedAt: {
      type: Date,
      required: true,
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    duration: {
      type: Number,
      default: null,
      min: 0,
    },
  },
  {
    timestamps: true,
    collection: "incidents",
  }
);

// Allow only one open incident per monitor.
incidentSchema.index(
  { monitorId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "open",
    },
  }
);

incidentSchema.index({
  workspaceId: 1,
  startedAt: -1,
});

incidentSchema.index({
  monitorId: 1,
  startedAt: -1,
});

export const Incident =
  (mongoose.models.Incident as Model<IIncident> | undefined) ||
  mongoose.model<IIncident>("Incident", incidentSchema);
