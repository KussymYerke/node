import type { ApplicationStatus } from './application.types.js';

export interface ApplicationResponse {
  id: string;
  studentId: string;
  programCode: string;
  motivation: string;
  status: ApplicationStatus;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
}
