import { Router } from 'express';
import { asyncHandler } from '../../common/middleware/async-handler.js';
import { validate } from '../../common/middleware/validate.js';
import {
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
} from './application.controller.js';
import {
  applicationIdParamsSchema,
  applicationListQuerySchema,
  createApplicationSchema,
  updateApplicationSchema,
} from './application.schemas.js';

export const applicationRouter = Router();

applicationRouter.get(
  '/',
  validate('query', applicationListQuerySchema),
  asyncHandler(listApplications),
);
applicationRouter.get(
  '/:id',
  validate('params', applicationIdParamsSchema),
  asyncHandler(getApplication),
);
applicationRouter.post(
  '/',
  validate('body', createApplicationSchema),
  asyncHandler(createApplication),
);
applicationRouter.patch(
  '/:id',
  validate('params', applicationIdParamsSchema),
  validate('body', updateApplicationSchema),
  asyncHandler(updateApplication),
);
applicationRouter.delete(
  '/:id',
  validate('params', applicationIdParamsSchema),
  asyncHandler(deleteApplication),
);
