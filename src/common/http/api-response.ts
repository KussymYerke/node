export interface ApiSuccess<T> {
  success: true;
  data: T;
  requestId: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedApiSuccess<T> extends ApiSuccess<T[]> {
  meta: PaginationMeta;
}

export interface ValidationIssue {
  path: string;
  message: string;
}

export interface ApiErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
    details?: ValidationIssue[];
  };
  requestId: string;
}
