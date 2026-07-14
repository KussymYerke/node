export enum DormApplicationStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  ASSIGNED = 'ASSIGNED',
  MOVED_IN = 'MOVED_IN',
  CANCELLED = 'CANCELLED',
}

export interface DormApplication {
  id: string;
  studentId: string;
  status: DormApplicationStatus;
  preferredDormitoryId?: string;
  note?: string;
  createdAt: Date;
  updatedAt: Date;
}
