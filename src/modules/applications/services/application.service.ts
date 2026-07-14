import { ConflictError, NotFoundError } from '../../../common/errors/http-errors.js';
import type {
  CreateApplicationDto,
  ListApplicationsQuery,
  UpdateApplicationDto,
} from '../dto/application.schemas.js';
import type { ApplicationRepository } from '../repositories/application.repository.js';
import type { ApplicationResponse } from '../types/application-response.types.js';
import type { ApplicationListFilters } from '../types/application.types.js';

export interface ApplicationListResult {
  items: ApplicationResponse[];
  total: number;
  page: number;
  limit: number;
}

export class ApplicationService {
  constructor(private readonly repository: ApplicationRepository) {}

  async list(query: ListApplicationsQuery): Promise<ApplicationListResult> {
    const filters: ApplicationListFilters = {
      page: query.page,
      limit: query.limit,
      sortField: query.sortField,
      sortDirection: query.sortDirection,
      ...(query.status ? { status: query.status } : {}),
      ...(query.studentId ? { studentId: query.studentId } : {}),
      ...(query.search ? { search: query.search } : {}),
    };
    const result = await this.repository.findMany(filters);

    return {
      items: result.items.map((application) => this.toResponse(application)),
      total: result.total,
      page: query.page,
      limit: query.limit,
    };
  }

  async getById(id: string): Promise<ApplicationResponse> {
    const application = await this.repository.findById(id);
    if (!application) throw new NotFoundError('Application');
    return this.toResponse(application);
  }

  async create(dto: CreateApplicationDto): Promise<ApplicationResponse> {
    const duplicate = await this.repository.findActiveDuplicate(dto.studentId, dto.programCode);
    if (duplicate) {
      throw new ConflictError('An active application for this student and program already exists');
    }

    const application = await this.repository.create(dto);
    return this.toResponse(application);
  }

  async update(id: string, dto: UpdateApplicationDto): Promise<ApplicationResponse> {
    const current = await this.repository.findById(id);
    if (!current) throw new NotFoundError('Application');

    if (dto.programCode && dto.programCode !== current.programCode) {
      const duplicate = await this.repository.findActiveDuplicate(current.studentId, dto.programCode);
      if (duplicate && duplicate.id !== id) {
        throw new ConflictError('An active application for this student and program already exists');
      }
    }

    const application = await this.repository.update(id, dto);
    return this.toResponse(application);
  }

  async remove(id: string): Promise<void> {
    const current = await this.repository.findById(id);
    if (!current) throw new NotFoundError('Application');
    await this.repository.softDelete(id);
  }

  private toResponse(application: {
    id: string;
    studentId: string;
    programCode: string;
    motivation: string;
    status: ApplicationResponse['status'];
    rejectionReason: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): ApplicationResponse {
    return {
      id: application.id,
      studentId: application.studentId,
      programCode: application.programCode,
      motivation: application.motivation,
      status: application.status,
      rejectionReason: application.rejectionReason,
      createdAt: application.createdAt.toISOString(),
      updatedAt: application.updatedAt.toISOString(),
    };
  }
}
