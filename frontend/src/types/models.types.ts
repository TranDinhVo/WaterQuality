import type {
  QualityRating,
  PriorityLevel,
  ReportStatus,
  UserRole,
  UserStatus,
  AlertSeverity,
  AlertStatus
} from './common.types';

export interface User {
  id: string;
  username: string;
  email: string;
  full_name: string;
  fullName?: string;
  phone?: string;
  avatar_url?: string;
  avatarUrl?: string;
  role: UserRole;
  status: UserStatus;
  agency_name?: string;
  agencyName?: string;
  managed_area?: string;
  managedArea?: string;
  roleDisplay?: string;
  created_at: string;
  createdAt?: string;
  updated_at: string;
  updatedAt?: string;
}

export interface WaterSource {
  id: string;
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
  latest_quality_rating?: QualityRating;
  latest_quality_measured_at?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  // Extended properties for detail view
  latestQuality?: WaterQuality;
  recentReports?: Report[];
}

export interface WaterQuality {
  id: string;
  water_source_id: string;
  measured_at: string;
  measured_by: string;
  ph?: number;
  turbidity?: number;
  cod?: number;
  bod?: number;
  coliform?: number;
  asen?: number;
  lead?: number;
  dissolved_oxygen?: number;
  temperature?: number;
  overall_rating: QualityRating;
  exceeded_parameters?: string;
  notes?: string;
  created_at: string;
  waterSource?: WaterSource;
}

export interface Report {
  id: string;
  code: string;
  water_source_id?: string;
  reported_by: string;
  description: string;
  latitude: number;
  longitude: number;
  province: string;
  district: string;
  ward?: string;
  address?: string;
  status: ReportStatus;
  priority_level: PriorityLevel;
  priority_score: number;
  keyword_score: number;
  nearby_reports_score: number;
  history_score: number;
  images?: string[];
  image_url?: string;
  proof_image_url?: string;
  assigned_to?: string; // ID of the user
  notes?: string;
  processing_notes?: string;
  resolution_params?: string;
  reported_at: string;
  created_at: string;
  updated_at: string;
  waterSource?: WaterSource;
  reporter?: User;
  reporter_name?: string;
  ai_analysis_result?: {
    priority_score: number;
    keyword_score: number;
    nearby_reports_score: number;
    history_score: number;
    location_cluster_id?: string;
  };
}

export interface Alert {
  id: string;
  water_source_id: string;
  water_quality_id?: string;
  alert_type: string;
  severity: AlertSeverity;
  status: AlertStatus;
  parameters_exceeded?: string;
  message: string;
  acknowledged_at?: string;
  acknowledged_by?: string;
  resolved_at?: string;
  resolved_by?: string;
  created_at: string;
  waterSource?: WaterSource;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  data?: Record<string, any>;
  is_read: boolean;
  read_at?: string;
  created_at: string;
}

export interface Threshold {
  id: string;
  parameter: string;
  safe_min?: number;
  safe_max?: number;
  warning_min?: number;
  warning_max?: number;
  danger_min?: number;
  danger_max?: number;
  danger_threshold_low?: number;
  danger_threshold_high?: number;
  unit?: string;
  description?: string;
  updated_at: string;
}

export interface Province {
  id: string;
  name: string;
  code: string;
}

export interface District {
  id: string;
  name: string;
  code: string;
  province_id: string;
}

export interface Ward {
  id: string;
  name: string;
  code: string;
  district_id: string;
}