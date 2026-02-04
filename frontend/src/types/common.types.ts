export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginationData {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  from: number;
  to: number;
}

export interface APIResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ListResponse<T> {
  data: T[];
  pagination: PaginationData;
}

export type QualityRating = 'safe' | 'warning' | 'danger';
export type PriorityLevel = 'low' | 'medium' | 'high' | 'urgent';
export type ReportStatus = 'new' | 'processing' | 'checked' | 'completed' | 'rejected';
export type UserRole = 'user' | 'agency' | 'admin';
export type UserStatus = 'active' | 'locked' | 'inactive';
export type AlertSeverity = 'info' | 'warning' | 'danger';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved';