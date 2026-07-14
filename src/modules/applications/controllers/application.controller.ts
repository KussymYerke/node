import type { Request, Response } from 'express';
import type {
  ApplicationIdParams,
  CreateApplicationDto,
  ListApplicationsQuery,
  UpdateApplicationDto,
} from '../dto/application.schemas.js';
import type { ApplicationService } from '../services/application.service.js';
import type { ApiSuccess, PaginatedApiSuccess } from '../../../common/http/api-response.js';
import type { ApplicationResponse } from '../types/application-response.types.js';

export class ApplicationController {
  constructor(private readonly service: ApplicationService) {}

  list = async (request: Request, response: Response): Promise<void> => {
    const query = request.query as unknown as ListApplicationsQuery;
    const result = await this.service.list(query);

    const body: PaginatedApiSuccess<ApplicationResponse> = {
      success: true,
      data: result.items,
      meta: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: Math.ceil(result.total / result.limit),
      },
      requestId: request.requestId,
    };

    response.status(200).json(body);
  };

  getById = async (request: Request, response: Response): Promise<void> => {
    const { id } = request.params as unknown as ApplicationIdParams;
    const application = await this.service.getById(id);

    const body: ApiSuccess<ApplicationResponse> = {
      success: true,
      data: application,
      requestId: request.requestId,
    };

    response.status(200).json(body);
  };

  create = async (request: Request, response: Response): Promise<void> => {
    const dto = request.body as CreateApplicationDto;
    const application = await this.service.create(dto);

    const body: ApiSuccess<ApplicationResponse> = {
      success: true,
      data: application,
      requestId: request.requestId,
    };

    response.status(201).location(`/api/applications/${application.id}`).json(body);
  };

  update = async (request: Request, response: Response): Promise<void> => {
    const { id } = request.params as unknown as ApplicationIdParams;
    const dto = request.body as UpdateApplicationDto;
    const application = await this.service.update(id, dto);

    const body: ApiSuccess<ApplicationResponse> = {
      success: true,
      data: application,
      requestId: request.requestId,
    };

    response.status(200).json(body);
  };

  remove = async (request: Request, response: Response): Promise<void> => {
    const { id } = request.params as unknown as ApplicationIdParams;
    await this.service.remove(id);
    response.status(204).send();
  };
}
