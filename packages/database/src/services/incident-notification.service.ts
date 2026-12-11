
import type { ClientSession } from "mongoose";

import { Workspace } from "../models/workspace.model";
import { User } from "../models/user.model";
import { Monitor } from "../models/monitor.model";

import { createNotification } from "./notification.service";

import type {
    NotificationEvent,
} from "../models/notification.model";

interface IncidentNotificationInput {
    workspaceId: string;
    monitorId: string;
    incidentId: string;

    event: NotificationEvent;

    statusCode: number | null;
    occurredAt: Date;

    duration?: number | null;
}

export async function createIncidentNotification(
    input: IncidentNotificationInput,
    session: ClientSession
) {
    const workspace = await Workspace.findById(
        input.workspaceId
    ).session(session);

    if (!workspace) {
        return null;
    }

    const settings = workspace.notificationSettings;

    if (settings?.emailEnabled === false) {
        return null;
    }

    if (
        input.event === "incident.opened" &&
        settings?.downtimeAlerts === false
    ) {
        return null;
    }

    if (
        input.event === "incident.resolved" &&
        settings?.recoveryAlerts === false
    ) {
        return null;
    }

    const owner = await User.findOne({
        _id: workspace.ownerId,
        isActive: true,
    })
        .select("email")
        .session(session);

    if (!owner?.email) {
        return null;
    }

    const monitor = await Monitor.findOne({
        _id: input.monitorId,
        workspaceId: input.workspaceId,
    }).session(session);

    if (!monitor) {
        return null;
    }

    return createNotification(
        {
            workspaceId: input.workspaceId,
            monitorId: input.monitorId,
            incidentId: input.incidentId,

            event: input.event,

            recipient: owner.email,

            monitorName: monitor.name,
            monitorUrl: monitor.url,

            statusCode: input.statusCode,
            occurredAt: input.occurredAt,

            duration: input.duration ?? null,
        },
        session
    );
}
