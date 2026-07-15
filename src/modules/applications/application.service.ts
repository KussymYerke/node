import { ConflictError, NotFoundError } from '../../common/errors/app-error.js';
import { applicationRepository } from './application.repository.js';
import type {
  AdmissionApplication,
  ApplicationListQuery,
  CreateApplicationDto,
  UpdateApplicationDto,
} from './application.types.js';

class ApplicationService {
  list(query: ApplicationListQuery) {
    const result = applicationRepository.findMany(query);
    return {
      data: result.data,
      meta: {
        page: query.page,
        limit: query.limit,
        total: result.total,
        totalPages: Math.ceil(result.total / query.limit),
      },
    };
  }

  getById(id: string): AdmissionApplication {
    const application = applicationRepository.findById(id);
    if (!application) {
      throw new NotFoundError('Application not found', 'APPLICATION_NOT_FOUND');
    }
    return application;
  }

  create(dto: CreateApplicationDto): AdmissionApplication {
    const activeApplication = applicationRepository.findActiveByStudentId(dto.studentId);
    if (activeApplication) {
      throw new ConflictError(
        'Student already has an active admission application',
        'ACTIVE_APPLICATION_EXISTS',
      );
    }
    return applicationRepository.create(dto);
  }

  update(id: string, dto: UpdateApplicationDto): AdmissionApplication {
    if (dto.status === 'REJECTED' && !dto.rejectionReason) {
      throw new ConflictError(
        'rejectionReason is required when status becomes REJECTED',
        'REJECTION_REASON_REQUIRED',
      );
    }

    const updated = applicationRepository.update(id, dto);
    if (!updated) {
      throw new NotFoundError('Application not found', 'APPLICATION_NOT_FOUND');
    }
    return updated;
  }

  delete(id: string): void {
    if (!applicationRepository.softDelete(id)) {
      throw new NotFoundError('Application not found', 'APPLICATION_NOT_FOUND');
    }
  }
}

export const applicationService = new ApplicationService();
