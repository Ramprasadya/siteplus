
import { z } from "zod";

export const MONITOR_INTERVALS = [
  60,
  300,
  600,
  1800,
  3600,
] as const;

export const MONITOR_TIMEOUTS = [
  5000,
  10000,
  15000,
  30000,
] as const;

export const createMonitorSchema = z.object({

  name: z
    .string()
    .trim()
    .min(2, "Monitor name is required")
    .max(100, "Monitor name is too long"),

  url: z
    .string()
    .trim()
    .min(1, "Website URL is required")
    .max(2048, "URL is too long")
    .url("Enter a valid URL"),

  type: z.enum(["http", "api"]),

  method: z.enum(["GET", "HEAD"]),

  interval: z.union([
    z.literal(60),
    z.literal(300),
    z.literal(600),
    z.literal(1800),
    z.literal(3600),
  ]),

  timeout: z.union([
    z.literal(5000),
    z.literal(10000),
    z.literal(15000),
    z.literal(30000),
  ]),

}).strict();


export type CreateMonitorInput = z.infer<
  typeof createMonitorSchema
>;

export const updateMonitorSchema = createMonitorSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided",
    }
  );

export type UpdateMonitorInput = z.infer<
  typeof updateMonitorSchema
>;
