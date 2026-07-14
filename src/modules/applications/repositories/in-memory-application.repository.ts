import { randomUUID } from 'node:crypto';
import type {
  CreateApplicationDto,
  UpdateApplicationDto,
} from '../dto/application.schemas.js';
import type { ApplicationRepository } from './application.repository.js';
import {
  ApplicationStatus,
  type AdmissionApplication,
  type ApplicationListFilters,
  type PaginatedApplications,
} from '../types/application.types.js';

const seedStudentA = '11111111-1111-4111-8111-111111111111';
const seedStudentB = '22222222-2222-4222-8222-222222222222';

export class InMemoryApplicationRepository implements ApplicationRepository {
  private readonly applications = new Map<string, AdmissionApplication>();

  constructor(seed = true) {
    if (seed) {
      const now = new Date();
      const records: AdmissionApplication[] = [
        {
          id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
          studentId: seedStudentA,
          programCode: 'CS-BSC',
          motivation: 'I want to study computer science and build reliable public digital services.',
          status: ApplicationStatus.SUBMITTED,
          rejectionReason: null,
          createdAt: new Date(now.getTime() - 86_400_000),
          updatedAt: new Date(now.getTime() - 43_200_000),
          deletedAt: null,
        },
        {
          id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
          studentId: seedStudentB,
          programCode: 'IS-MSC',
          motivation: 'My goal is to deepen my information systems knowledge and lead product teams.',
          status: ApplicationStatus.DRAFT,
          rejectionReason: null,
          createdAt: now,
          updatedAt: now,
          deletedAt: null,
        },
      ];

      for (const record of records) this.applications.set(record.id, record);
    }
  }

  async findMany(filters: ApplicationListFilters): Promise<PaginatedApplications> {
    let items = [...this.applications.values()].filter((item) => item.deletedAt === null);

    if (filters.status) items = items.filter((item) => item.status === filters.status);
    if (filters.studentId) items = items.filter((item) => item.studentId === filters.studentId);
    if (filters.search) {
      const search = filters.search.toLowerCase();
      items = items.filter(
        (item) =>
          item.programCode.toLowerCase().includes(search) ||
          item.motivation.toLowerCase().includes(search),
      );
    }

    items.sort((left, right) => {
      const leftValue = left[filters.sortField];
      const rightValue = right[filters.sortField];
      const comparison =
        leftValue instanceof Date && rightValue instanceof Date
          ? leftValue.getTime() - rightValue.getTime()
          : String(leftValue).localeCompare(String(rightValue));

      return filters.sortDirection === 'asc' ? comparison : -comparison;
    });

    const total = items.length;
    const offset = (filters.page - 1) * filters.limit;

    return {
      items: items.slice(offset, offset + filters.limit),
      total,
    };
  }

  async findById(id: string): Promise<AdmissionApplication | null> {
    const record = this.applications.get(id);
    return record && record.deletedAt === null ? record : null;
  }

  async findActiveDuplicate(
    studentId: string,
    programCode: string,
  ): Promise<AdmissionApplication | null> {
    return (
      [...this.applications.values()].find(
        (item) =>
          item.deletedAt === null &&
          item.studentId === studentId &&
          item.programCode === programCode &&
          ![ApplicationStatus.REJECTED, ApplicationStatus.ENROLLED].includes(item.status),
      ) ?? null
    );
  }

  async create(dto: CreateApplicationDto): Promise<AdmissionApplication> {
    const now = new Date();
    const record: AdmissionApplication = {
      id: randomUUID(),
      studentId: dto.studentId,
      programCode: dto.programCode,
      motivation: dto.motivation,
      status: ApplicationStatus.DRAFT,
      rejectionReason: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };

    this.applications.set(record.id, record);
    return record;
  }

  async update(id: string, dto: UpdateApplicationDto): Promise<AdmissionApplication> {
    const current = this.applications.get(id);
    if (!current) throw new Error('Application repository invariant violated');

    const next: AdmissionApplication = {
      ...current,
      ...(dto.programCode !== undefined ? { programCode: dto.programCode } : {}),
      ...(dto.motivation !== undefined ? { motivation: dto.motivation } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      ...(dto.rejectionReason !== undefined ? { rejectionReason: dto.rejectionReason } : {}),
      updatedAt: new Date(),
    };

    this.applications.set(id, next);
    return next;
  }

  async softDelete(id: string): Promise<void> {
    const current = this.applications.get(id);
    if (!current) throw new Error('Application repository invariant violated');

    this.applications.set(id, {
      ...current,
      deletedAt: new Date(),
      updatedAt: new Date(),
    });
  }
}
