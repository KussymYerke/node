import { Router } from 'express';
import { asyncHandler } from '../../../common/utils/async-handler.js';
import { validate } from '../../../common/middleware/validate.middleware.js';
import { ApplicationController } from '../controllers/application.controller.js';
import {
  applicationIdParamsSchema,
  createApplicationBodySchema,
  listApplicationsQuerySchema,
  updateApplicationBodySchema,
} from '../dto/application.schemas.js';
import { InMemoryApplicationRepository } from '../repositories/in-memory-application.repository.js';
import { ApplicationService } from '../services/application.service.js';

export function createApplicationRouter(options: { seed?: boolean } = {}): Router {
  const repository = new InMemoryApplicationRepository(options.seed ?? true);
  const service = new ApplicationService(repository);
  const controller = new ApplicationController(service);
  const router = Router();

  router.get(
    '/',
    validate({ query: listApplicationsQuerySchema }),
    asyncHandler(controller.list),
  );
  router.get(
    '/:id',
    validate({ params: applicationIdParamsSchema }),
    asyncHandler(controller.getById),
  );
  router.post(
    '/',
    validate({ body: createApplicationBodySchema }),
    asyncHandler(controller.create),
  );
  router.patch(
    '/:id',
    validate({ params: applicationIdParamsSchema, body: updateApplicationBodySchema }),
    asyncHandler(controller.update),
  );
  router.delete(
    '/:id',
    validate({ params: applicationIdParamsSchema }),
    asyncHandler(controller.remove),
  );

  return router;
}
