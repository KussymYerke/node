import { randomUUID } from 'node:crypto';
import type {
  AdmissionApplication,
  ApplicationListQuery,
  CreateApplicationDto,
  UpdateApplicationDto,
} from './application.types.js';

class ApplicationRepository {
  private applications: AdmissionApplication[] = [];

  findMany(query: ApplicationListQuery): { data: AdmissionApplication[]; total: number } {
    const filtered = this.applications.filter((application) => {
      if (application.deletedAt) return false;
      if (query.status && application.status !== query.status) return false;
      if (query.studentId && application.studentId !== query.studentId) return false;
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      const delta = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return query.sort === 'createdAt:asc' ? delta : -delta;
    });

    const offset = (query.page - 1) * query.limit;
    return {
      data: sorted.slice(offset, offset + query.limit),
      total: sorted.length,
    };
  }

  findById(id: string): AdmissionApplication | undefined {
    return this.applications.find((application) => application.id === id && !application.deletedAt);
  }

  findActiveByStudentId(studentId: string): AdmissionApplication | undefined {
    return this.applications.find(
      (application) =>
        application.studentId === studentId &&
        !application.deletedAt &&
        !['REJECTED'].includes(application.status),
    );
  }

  create(dto: CreateApplicationDto): AdmissionApplication {
    const now = new Date().toISOString();
    const application: AdmissionApplication = {
      id: randomUUID(),
      studentId: dto.studentId,
      universityId: dto.universityId,
      programId: dto.programId,
      motivationLetter: dto.motivationLetter ?? null,
      status: 'DRAFT',
      rejectionReason: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };

    this.applications.push(application);
    return application;
  }

  update(id: string, dto: UpdateApplicationDto): AdmissionApplication | undefined {
    const application = this.findById(id);
    if (!application) return undefined;

    Object.assign(application, dto, { updatedAt: new Date().toISOString() });
    return application;
  }

  softDelete(id: string): boolean {
    const application = this.findById(id);
    if (!application) return false;

    application.deletedAt = new Date().toISOString();
    application.updatedAt = application.deletedAt;
    return true;
  }

  reset(): void {
    this.applications = [];
  }
}

export const applicationRepository = new ApplicationRepository();
