import { z } from "zod";

export const statusPageSchema = z.object({
  enabled: z.boolean(),

  title: z.string()
    .trim()
    .min(2)
    .max(100),

  description: z.string()
    .trim()
    .max(300),

  monitorIds: z.array(
    z.string().regex(/^[a-fA-F0-9]{24}$/)
  ).max(50),
}).strict();

export type StatusPageInput = z.infer<
  typeof statusPageSchema
>;