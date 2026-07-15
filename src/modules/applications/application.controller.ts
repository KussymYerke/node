import type { Request, Response } from 'express';
import { applicationService } from './application.service.js';
import type {
  ApplicationListQuery,
  CreateApplicationDto,
  UpdateApplicationDto,
} from './application.types.js';

export async function listApplications(req: Request, res: Response): Promise<void> {
  const result = applicationService.list(req.query as unknown as ApplicationListQuery);
  res.status(200).json(result);
}

export async function getApplication(req: Request, res: Response): Promise<void> {
  const application = applicationService.getById(String(req.params.id));
  res.status(200).json({ data: application });
}

export async function createApplication(req: Request, res: Response): Promise<void> {
  const application = applicationService.create(req.body as CreateApplicationDto);
  res.status(201).json({ data: application });
}

export async function updateApplication(req: Request, res: Response): Promise<void> {
  const application = applicationService.update(
    String(req.params.id),
    req.body as UpdateApplicationDto,
  );
  res.status(200).json({ data: application });
}

export async function deleteApplication(req: Request, res: Response): Promise<void> {
  applicationService.delete(String(req.params.id));
  res.status(204).send();
}
