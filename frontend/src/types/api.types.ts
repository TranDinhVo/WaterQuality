import type {
  User,
  WaterSource,
  WaterQuality,
  Report,
  Alert,
  Notification,
  Threshold,
  Province,
  District,
  Ward
} from './models.types';
import type { ListResponse, PaginationParams } from './common.types';

// Auth Types
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  data: {
    user: User;
    accessToken: string;
    refreshToken: string;
  };
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

export interface RegisterResponse {
  data: User;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  data: {
    accessToken: string;
  };
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// Reports Types
export interface ReportFilters {
  status?: string;
  priorityLevel?: string;
  province?: string;
  district?: string;
  waterSourceId?: string;
  reportedBy?: string;
  startDate?: string;
  endDate?: string;
}

export interface CreateReportRequest {
  waterSourceId?: string;
  description: string;
  latitude: number;
  longitude: number;
  province: string;
  district: string;
  ward?: string;
  address?: string;
  images?: string[];
}

export interface UpdateReportRequest {
  status?: string;
  assignedTo?: string;
  processingNotes?: string;
}

export type ReportListResponse = ListResponse<Report>;
export interface ReportDetailResponse {
  data: Report;
}

// Water Sources Types
export interface WaterSourceFilters {
  type?: string;
  province?: string;
  district?: string;
  rating?: string;
}

export interface CreateWaterSourceRequest {
  code: string;
  name: string;
  type: string;
  province: string;
  district: string;
  ward?: string;
  address?: string;
  latitude: number;
  longitude: number;
  description?: string;
}

export interface UpdateWaterSourceRequest {
  name?: string;
  type?: string;
  description?: string;
}

export interface NearbySourcesRequest {
  latitude: number;
  longitude: number;
  radius: number;
}

export type WaterSourceListResponse = ListResponse<WaterSource>;
export interface WaterSourceDetailResponse {
  data: WaterSource;
}

// Water Quality Types
export interface WaterQualityFilters {
  waterSourceId?: string;
  rating?: string;
  startDate?: string;
  endDate?: string;
}

export interface CreateWaterQualityRequest {
  waterSourceId: string;
  measuredAt: string;
  ph?: number;
  turbidity?: number;
  cod?: number;
  bod?: number;
  coliform?: number;
  asen?: number;
  lead?: number;
  dissolved_oxygen?: number;
  temperature?: number;
  notes?: string;
}

export type WaterQualityListResponse = ListResponse<WaterQuality>;
export interface WaterQualityDetailResponse {
  data: WaterQuality;
}
export interface QualityHistoryResponse {
  data: WaterQuality[];
}

// Alerts Types
export interface AlertFilters {
  severity?: string;
  status?: string;
  waterSourceId?: string;
}

export interface UpdateAlertRequest {
  status?: string;
}

export type AlertListResponse = ListResponse<Alert>;
export interface AlertDetailResponse {
  data: Alert;
}

// Notifications Types
export type NotificationListResponse = ListResponse<Notification>;

// Analytics Types
export interface DashboardData {
  statistics: {
    totalSources: number;
    totalReports: number;
    activeAlerts: number;
    qualityByRating: {
      safe: number;
      warning: number;
      danger: number;
    };
  };
  recentReports: Report[];
  recentAlerts: Alert[];
  qualityTrend: Array<{
    date: string;
    safe: number;
    warning: number;
    danger: number;
  }>;
}

export interface TrendData {
  dates: string[];
  safe: number[];
  warning: number[];
  danger: number[];
}

export interface AnalyticsFilters {
  startDate?: string;
  endDate?: string;
  province?: string;
  district?: string;
}

// Admin Types
export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  role: string;
  agencyName?: string;
  managedArea?: string;
}

export interface UpdateUserRequest {
  fullName?: string;
  phone?: string;
  role?: string;
  status?: string;
  agencyName?: string;
  managedArea?: string;
}

export type UserListResponse = ListResponse<User>;

export interface UpdateThresholdRequest {
  safe_min?: number;
  safe_max?: number;
  warning_min?: number;
  warning_max?: number;
  danger_min?: number;
  danger_max?: number;
  danger_threshold_low?: number;
  danger_threshold_high?: number;
}

// Location Types
export interface LocationPath {
  province: Province;
  district?: District;
  ward?: Ward;
}


export interface AnalyticsTrend {
  qualityTrend: Array<{
    month: string;
    safe: number;
    warning: number;
    danger: number;
  }>;
  parameterTrend: Array<{
    month: string;
    avgPh: number;
    avgTurbidity: number;
    avgCod: number;
    avgBod: number;
  }>;
  sourceTypes: Array<{
    name: string;
    value: number;
  }>;
  priorityDistribution: {
    urgent: number;
    high: number;
    medium: number;
    low: number;
  };
}

export interface DashboardData {
  statistics: {
    totalSources: number;
    totalReports: number;
    activeAlerts: number;
    qualityByRating: {
      safe: number;
      warning: number;
      danger: number;
    };
  };
  recentReports: Report[];
  recentAlerts: Alert[];
  qualityTrend: Array<{
    date: string;
    safe: number;
    warning: number;
    danger: number;
  }>;
}
export {
  User,
  WaterSource,
  WaterQuality,
  Report,
  Alert,
  Notification,
  Threshold,
  Province,
  District,
  Ward,
  PaginationParams,
  ListResponse
};