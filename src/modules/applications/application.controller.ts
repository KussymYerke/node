import type { Request, Response } from 'express';
import { applicationService } from './application.service.js';
import type { ApplicationListQuery, CreateApplicationDto, UpdateApplicationDto } from './application.types.js';

export async function listApplications(req: Request, res: Response): Promise<void> { res.status(200).json(await applicationService.list(req.query as unknown as ApplicationListQuery)); }
export async function getApplication(req: Request, res: Response): Promise<void> { res.status(200).json({ data: await applicationService.getById(String(req.params.id)) }); }
export async function createApplication(req: Request, res: Response): Promise<void> { res.status(201).json({ data: await applicationService.create(req.body as CreateApplicationDto) }); }
export async function updateApplication(req: Request, res: Response): Promise<void> { res.status(200).json({ data: await applicationService.update(String(req.params.id), req.body as UpdateApplicationDto) }); }
export async function deleteApplication(req: Request, res: Response): Promise<void> { await applicationService.delete(String(req.params.id)); res.status(204).send(); }
