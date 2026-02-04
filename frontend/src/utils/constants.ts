// Report Status
export const REPORT_STATUS = {
  NEW: 'new',
  PROCESSING: 'processing',
  CHECKED: 'checked',
  COMPLETED: 'completed',
  REJECTED: 'rejected',
} as const;

export const REPORT_STATUS_LABELS: Record<string, string> = {
  new: 'Mới',
  processing: 'Đang xử lý',
  checked: 'Đã kiểm tra',
  completed: 'Hoàn thành',
  rejected: 'Từ chối',
};

export const REPORT_STATUS_COLORS: Record<string, string> = {
  new: 'blue',
  processing: 'orange',
  checked: 'cyan',
  completed: 'green',
  rejected: 'red',
};

// Priority Levels
export const PRIORITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
} as const;

export const PRIORITY_LABELS: Record<string, string> = {
  low: 'Thấp',
  medium: 'Trung bình',
  high: 'Cao',
  urgent: 'Khẩn cấp',
};

export const PRIORITY_COLORS: Record<string, string> = {
  low: 'default',
  medium: 'blue',
  high: 'orange',
  urgent: 'red',
};

// Quality Ratings
export const QUALITY_RATINGS = {
  SAFE: 'safe',
  WARNING: 'warning',
  DANGER: 'danger',
} as const;

export const QUALITY_LABELS: Record<string, string> = {
  safe: 'An toàn',
  warning: 'Cảnh báo',
  danger: 'Nguy hiểm',
};

export const QUALITY_COLORS: Record<string, string> = {
  safe: 'green',
  warning: 'orange',
  danger: 'red',
};

// User Roles
export const USER_ROLES = {
  USER: 'user',
  AGENCY: 'agency',
  ADMIN: 'admin',
} as const;

export const USER_ROLE_LABELS: Record<string, string> = {
  user: 'Người dùng',
  agency: 'Cơ quan',
  admin: 'Quản trị viên',
};

// User Status
export const USER_STATUS = {
  ACTIVE: 'active',
  LOCKED: 'locked',
  INACTIVE: 'inactive',
} as const;

export const USER_STATUS_LABELS: Record<string, string> = {
  active: 'Hoạt động',
  locked: 'Đã khóa',
  inactive: 'Không hoạt động',
};

export const USER_STATUS_COLORS: Record<string, string> = {
  active: 'green',
  locked: 'red',
  inactive: 'default',
};

// Water Source Types
export const WATER_SOURCE_TYPES = {
  RIVER: 'river',
  LAKE: 'lake',
  WELL: 'well',
  RESERVOIR: 'reservoir',
  GROUNDWATER: 'groundwater',
} as const;

export const WATER_SOURCE_TYPE_LABELS: Record<string, string> = {
  river: 'Sông',
  lake: 'Hồ',
  well: 'Giếng',
  reservoir: 'Hồ chứa',
  groundwater: 'Nước ngầm',
};

// Alert Severities
export const ALERT_SEVERITIES = {
  INFO: 'info',
  WARNING: 'warning',
  DANGER: 'danger',
} as const;

export const ALERT_SEVERITY_LABELS: Record<string, string> = {
  info: 'Thông tin',
  warning: 'Cảnh báo',
  danger: 'Nguy hiểm',
};

export const ALERT_SEVERITY_COLORS: Record<string, string> = {
  info: 'blue',
  warning: 'orange',
  danger: 'red',
};

// Alert Status
export const ALERT_STATUS = {
  ACTIVE: 'active',
  ACKNOWLEDGED: 'acknowledged',
  RESOLVED: 'resolved',
} as const;

export const ALERT_STATUS_LABELS: Record<string, string> = {
  active: 'Đang hoạt động',
  acknowledged: 'Đã xác nhận',
  resolved: 'Đã xử lý',
};

// Pagination defaults
export const DEFAULT_PAGE_SIZE = 20;
export const PAGE_SIZE_OPTIONS = ['10', '20', '50', '100'];

// Map settings
export const DEFAULT_MAP_CENTER = {
  lat: 10.762622,
  lng: 106.660172,
};
export const DEFAULT_MAP_ZOOM = 12;
