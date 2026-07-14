export enum ApplicationStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  ENROLLED = 'ENROLLED',
}

export interface AdmissionApplication {
  id: string;
  studentId: string;
  programCode: string;
  motivation: string;
  status: ApplicationStatus;
  rejectionReason: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface ApplicationListFilters {
  status?: ApplicationStatus;
  studentId?: string;
  search?: string;
  page: number;
  limit: number;
  sortField: 'createdAt' | 'updatedAt' | 'programCode';
  sortDirection: 'asc' | 'desc';
}

export interface PaginatedApplications {
  items: AdmissionApplication[];
  total: number;
}
