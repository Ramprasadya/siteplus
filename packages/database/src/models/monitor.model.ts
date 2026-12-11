import mongoose, { Schema, type Model } from "mongoose";

export interface IMonitor {
  workspaceId: mongoose.Types.ObjectId;
  name: string;
  url: string;
  type: "http" | "api";
  method: "GET" | "HEAD";
  interval: number;
  timeout: number;
  status: "up" | "down" | "pending";
  isActive: boolean;
  lastCheckedAt: Date | null;
  lastResponseTime: number | null;
  lastStatusCode: number | null;
  createdAt: Date;
  updatedAt: Date;
  scheduleStatus: ScheduleStatus;
  scheduleError: string | null;
  configVersion: number;
  lastManualCheckAt: Date | null;
  isPublic: boolean;
}

export type ScheduleStatus =
  | "pending"
  | "scheduled"
  | "failed"
  | "paused";

const monitorSchema = new Schema<IMonitor>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    url: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: ["http", "api"],
      default: "http",
    },

    method: {
      type: String,
      enum: ["GET", "HEAD"],
      default: "GET",
    },

    isPublic: {
      type: Boolean,
      default: false,
      required: true,
    },

    interval: {
      type: Number,
      enum: [60, 300, 600, 1800, 3600],
      default: 300,
    },

    timeout: {
      type: Number,
      min: 1000,
      max: 30000,
      default: 10000,
    },

    status: {
      type: String,
      enum: ["up", "down", "pending"],
      default: "pending",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    lastCheckedAt: {
      type: Date,
      default: null,
    },

    lastResponseTime: {
      type: Number,
      default: null,
    },

    lastStatusCode: {
      type: Number,
      default: null,
    },
    scheduleStatus: {
      type: String,
      enum: [
        "pending",
        "scheduled",
        "failed",
        "paused",
      ],
      default: "pending",
      required: true,
    },

    scheduleError: {
      type: String,
      default: null,
    },
    configVersion: {
      type: Number,
      default: 0,
      required: true,
    },

    lastManualCheckAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "monitors",
  }
);

monitorSchema.index({
  workspaceId: 1,
  createdAt: -1,
});

monitorSchema.index({
  isActive: 1,
  lastCheckedAt: 1,
});

monitorSchema.index({
  scheduleStatus: 1,
  isActive: 1,
});

monitorSchema.index({
  workspaceId: 1,
  isPublic: 1,
});

export const Monitor =
  (mongoose.models.Monitor as Model<IMonitor> | undefined) ||
  mongoose.model<IMonitor>("Monitor", monitorSchema);
