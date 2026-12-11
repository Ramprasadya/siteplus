import { z } from "zod";

export const notificationSettingsSchema = z.object({
  emailEnabled: z.boolean(),

  downtimeAlerts: z.boolean(),

  recoveryAlerts: z.boolean(),
}).strict();

export type NotificationSettingsInput = z.infer<
  typeof notificationSettingsSchema
>;