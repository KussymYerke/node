import { z } from 'zod';
import { applicationStatuses } from './application.types.js';

export const applicationIdParamsSchema = z.object({
  id: z.string().uuid(),
});

export const createApplicationSchema = z.object({
  studentId: z.string().uuid(),
  universityId: z.string().trim().min(2).max(100),
  programId: z.string().trim().min(2).max(100),
  motivationLetter: z.string().trim().min(20).max(5000).optional(),
});

export const updateApplicationSchema = z
  .object({
    universityId: z.string().trim().min(2).max(100).optional(),
    programId: z.string().trim().min(2).max(100).optional(),
    motivationLetter: z.string().trim().min(20).max(5000).nullable().optional(),
    status: z.enum(applicationStatuses).optional(),
    rejectionReason: z.string().trim().min(5).max(2000).nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field must be provided',
  });

export const applicationListQuerySchema = z.object({
  status: z.enum(applicationStatuses).optional(),
  studentId: z.string().uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(['createdAt:asc', 'createdAt:desc']).default('createdAt:desc'),
});
