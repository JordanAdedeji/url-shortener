import { z } from 'zod';

export const createUrlSchema = z.object({
  url: z.string().url('Invalid URL format'),
  customCode: z
    .string()
    .min(3, 'Custom code must be at least 3 characters')
    .max(20, 'Custom code must be at most 20 characters')
    .regex(/^[a-zA-Z0-9-_]+$/, 'Custom code can only contain letters, numbers, hyphens, and underscores')
    .optional(),
  expiresIn: z
    .number()
    .min(1, 'Expiration must be at least 1 hour')
    .max(8760, 'Expiration cannot exceed 1 year (8760 hours)')
    .optional(),
});

export const shortCodeSchema = z
  .string()
  .min(3)
  .max(20)
  .regex(/^[a-zA-Z0-9-_]+$/);

export type CreateUrlInput = z.infer<typeof createUrlSchema>;
