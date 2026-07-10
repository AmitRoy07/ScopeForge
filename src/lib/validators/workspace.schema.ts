import { z } from "zod";

export const workspaceSettingsSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
    brandColor: z
      .string()
      .regex(/^#([0-9A-Fa-f]{6})$/, "Must be a valid hex color, e.g. #4F46E5"),
    hourlyRate: z
      .string()
      .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid rate, e.g. 25 or 25.50")
      .refine((value) => Number(value) > 0 && Number(value) <= 10000, {
        message: "Rate must be between 0 and 10,000",
      }),
    logoUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  })
  .strict();

export type WorkspaceSettingsInput = z.infer<typeof workspaceSettingsSchema>;
