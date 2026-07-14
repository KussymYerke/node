export enum UserRole {
  STUDENT = 'STUDENT',
  ADMISSION_MANAGER = 'ADMISSION_MANAGER',
  DORM_MANAGER = 'DORM_MANAGER',
  ADMIN = 'ADMIN',
}

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export type UserResponse = Omit<User, 'passwordHash'>;
