import mongoose, { Schema, type Model } from "mongoose";

export interface IMonitorCheck {
  monitorId: mongoose.Types.ObjectId;
  workspaceId: mongoose.Types.ObjectId;
  status: "up" | "down";
  statusCode: number | null;
  responseTime: number;
  error: string | null;
  checkedAt: Date;
  createdAt: Date;
  updatedAt: Date;
  jobId: string;
}

const monitorCheckSchema = new Schema<IMonitorCheck>(
  {
    monitorId: {
      type: Schema.Types.ObjectId,
      ref: "Monitor",
      required: true,
    },
    jobId: {
      type: String,
      required: true,
      unique: true,
    },
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    status: {
      type: String,
      enum: ["up", "down"],
      required: true,
    },

    statusCode: {
      type: Number,
      default: null,
    },

    responseTime: {
      type: Number,
      required: true,
      min: 0,
    },

    error: {
      type: String,
      default: null,
    },

    checkedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "monitor_checks",
  }
);

monitorCheckSchema.index({
  monitorId: 1,
  checkedAt: -1,
});

monitorCheckSchema.index({
  workspaceId: 1,
  checkedAt: -1,
});

monitorCheckSchema.index(
  { checkedAt: 1 },
  { expireAfterSeconds: 90 * 24 * 60 * 60 }
);

export const MonitorCheck =
  (mongoose.models.MonitorCheck as
    | Model<IMonitorCheck>
    | undefined) ||
  mongoose.model<IMonitorCheck>(
    "MonitorCheck",
    monitorCheckSchema
  );