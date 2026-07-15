export const applicationStatuses = [
  'DRAFT',
  'SUBMITTED',
  'UNDER_REVIEW',
  'APPROVED',
  'REJECTED',
  'ENROLLED',
] as const;

export type ApplicationStatus = (typeof applicationStatuses)[number];

export interface AdmissionApplication {
  id: string;
  studentId: string;
  universityId: string;
  programId: string;
  motivationLetter: string | null;
  status: ApplicationStatus;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CreateApplicationDto {
  studentId: string;
  universityId: string;
  programId: string;
  motivationLetter?: string;
}

export interface UpdateApplicationDto {
  universityId?: string;
  programId?: string;
  motivationLetter?: string | null;
  status?: ApplicationStatus;
  rejectionReason?: string | null;
}

export interface ApplicationListQuery {
  status?: ApplicationStatus;
  studentId?: string;
  page: number;
  limit: number;
  sort: 'createdAt:asc' | 'createdAt:desc';
}
