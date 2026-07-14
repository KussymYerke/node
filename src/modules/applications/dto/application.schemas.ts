import { z } from 'zod';
import { ApplicationStatus } from '../types/application.types.js';

const uuidSchema = z.string().uuid('Must be a valid UUID');

export const applicationIdParamsSchema = z.object({
  id: uuidSchema,
});

export const createApplicationBodySchema = z.object({
  studentId: uuidSchema,
  programCode: z
    .string()
    .trim()
    .min(2, 'programCode must contain at least 2 characters')
    .max(30)
    .transform((value) => value.toUpperCase()),
  motivation: z.string().trim().min(20).max(2000),
});

export const updateApplicationBodySchema = z
  .object({
    programCode: z.string().trim().min(2).max(30).transform((value) => value.toUpperCase()).optional(),
    motivation: z.string().trim().min(20).max(2000).optional(),
    status: z.nativeEnum(ApplicationStatus).optional(),
    rejectionReason: z.string().trim().min(5).max(500).nullable().optional(),
  })
  .strict()
  .refine((body) => Object.keys(body).length > 0, {
    message: 'At least one field must be provided',
  })
  .superRefine((body, context) => {
    if (body.status === ApplicationStatus.REJECTED && !body.rejectionReason) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['rejectionReason'],
        message: 'rejectionReason is required when status is REJECTED',
      });
    }
  });

const sortSchema = z
  .string()
  .regex(/^(createdAt|updatedAt|programCode):(asc|desc)$/)
  .default('createdAt:desc');

export const listApplicationsQuerySchema = z
  .object({
    status: z.nativeEnum(ApplicationStatus).optional(),
    studentId: uuidSchema.optional(),
    search: z.string().trim().min(1).max(100).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    sort: sortSchema,
  })
  .transform((query) => {
    const [sortField, sortDirection] = query.sort.split(':') as [
      'createdAt' | 'updatedAt' | 'programCode',
      'asc' | 'desc',
    ];

    return {
      ...(query.status ? { status: query.status } : {}),
      ...(query.studentId ? { studentId: query.studentId } : {}),
      ...(query.search ? { search: query.search } : {}),
      page: query.page,
      limit: query.limit,
      sortField,
      sortDirection,
    };
  });

export type CreateApplicationDto = z.infer<typeof createApplicationBodySchema>;
export type UpdateApplicationDto = z.infer<typeof updateApplicationBodySchema>;
export type ListApplicationsQuery = z.infer<typeof listApplicationsQuerySchema>;
export type ApplicationIdParams = z.infer<typeof applicationIdParamsSchema>;
