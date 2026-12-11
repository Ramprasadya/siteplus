
import mongoose, {
  Schema,
  type Model,
  type Types,
} from "mongoose";

export type NotificationEvent =
  | "incident.opened"
  | "incident.resolved";

export type NotificationStatus =
  | "pending"
  | "queued"
  | "processing"
  | "sent"
  | "failed";

export interface INotification {
  workspaceId: Types.ObjectId;
  monitorId: Types.ObjectId;
  incidentId: Types.ObjectId;

  event: NotificationEvent;

  channel: "email";
  recipient: string;

  monitorName: string;
  monitorUrl: string;

  statusCode: number | null;
  occurredAt: Date;
  duration: number | null;

  status: NotificationStatus;

  deduplicationKey: string;

  attempts: number;

  jobId: string | null;
  messageId: string | null;

  queuedAt: Date | null;
  sentAt: Date | null;

  lastError: string | null;

  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    monitorId: {
      type: Schema.Types.ObjectId,
      ref: "Monitor",
      required: true,
    },

    incidentId: {
      type: Schema.Types.ObjectId,
      ref: "Incident",
      required: true,
    },

    event: {
      type: String,
      enum: [
        "incident.opened",
        "incident.resolved",
      ],
      required: true,
    },

    channel: {
      type: String,
      enum: ["email"],
      default: "email",
    },

    recipient: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    monitorName: {
      type: String,
      required: true,
    },

    monitorUrl: {
      type: String,
      required: true,
    },

    statusCode: {
      type: Number,
      default: null,
    },

    occurredAt: {
      type: Date,
      required: true,
    },

    duration: {
      type: Number,
      default: null,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "queued",
        "processing",
        "sent",
        "failed",
      ],
      default: "pending",
      required: true,
    },

    deduplicationKey: {
      type: String,
      required: true,
      unique: true,
    },

    attempts: {
      type: Number,
      default: 0,
    },

    jobId: {
      type: String,
      default: null,
    },

    messageId: {
      type: String,
      default: null,
    },

    queuedAt: {
      type: Date,
      default: null,
    },

    sentAt: {
      type: Date,
      default: null,
    },

    lastError: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "notifications",
  }
);

notificationSchema.index({
  status: 1,
  createdAt: 1,
});

notificationSchema.index({
  workspaceId: 1,
  createdAt: -1,
});

notificationSchema.index({
  incidentId: 1,
});

export const Notification =
  (mongoose.models.Notification as
    Model<INotification> | undefined) ||
  mongoose.model<INotification>(
    "Notification",
    notificationSchema
  );
