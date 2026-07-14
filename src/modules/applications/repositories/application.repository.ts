import type {
  AdmissionApplication,
  ApplicationListFilters,
  PaginatedApplications,
} from '../types/application.types.js';
import type {
  CreateApplicationDto,
  UpdateApplicationDto,
} from '../dto/application.schemas.js';

export interface ApplicationRepository {
  findMany(filters: ApplicationListFilters): Promise<PaginatedApplications>;
  findById(id: string): Promise<AdmissionApplication | null>;
  findActiveDuplicate(studentId: string, programCode: string): Promise<AdmissionApplication | null>;
  create(dto: CreateApplicationDto): Promise<AdmissionApplication>;
  update(id: string, dto: UpdateApplicationDto): Promise<AdmissionApplication>;
  softDelete(id: string): Promise<void>;
}
