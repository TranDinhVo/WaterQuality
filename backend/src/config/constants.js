module.exports = {
  // User Roles
  ROLES: {
    USER: "user",
    AGENCY: "agency",
    ADMIN: "admin",
  },

  // User Status
  USER_STATUS: {
    ACTIVE: "active",
    LOCKED: "locked",
    PENDING: "pending",
  },

  // Water Source Types
  WATER_SOURCE_TYPES: {
    RIVER: "river",
    LAKE: "lake",
    WELL: "well",
    STREAM: "stream",
    CANAL: "canal",
  },

  // Water Quality Ratings
  QUALITY_RATINGS: {
    SAFE: "safe",
    WARNING: "warning",
    DANGER: "danger",
  },

  // Report Status
  REPORT_STATUS: {
    NEW: "new",
    PROCESSING: "processing",
    CHECKED: "checked",
    COMPLETED: "completed",
  },

  // Report Priority Levels
  PRIORITY_LEVELS: {
    URGENT: "urgent",
    HIGH: "high",
    MEDIUM: "medium",
    LOW: "low",
  },

  // Alert Severity
  ALERT_SEVERITY: {
    WARNING: "warning",
    DANGER: "danger",
  },

  // Alert Status
  ALERT_STATUS: {
    ACTIVE: "active",
    ACKNOWLEDGED: "acknowledged",
    RESOLVED: "resolved",
  },

  // Activity Log Status
  LOG_STATUS: {
    SUCCESS: "success",
    FAILED: "failed",
  },

  // Permission Modules
  PERMISSION_MODULES: {
    MAP: "map",
    SOURCES: "sources",
    QUALITY: "quality",
    REPORTS: "reports",
    DASHBOARD: "dashboard",
    ANALYTICS: "analytics",
    USERS: "users",
    PERMISSIONS: "permissions",
    CONFIG: "config",
    LOGS: "logs",
  },

  // AI Priority Keywords with scores
  URGENT_KEYWORDS: {
    "đen kịt": 10,
    đen: 10,
    "hôi thối": 10,
    hôi: 10,
    thối: 10,
    "cá chết": 5,
    chết: 5,
    nổi: 5,
    "dầu loang": 8,
    dầu: 5,
    "ô nhiễm nặng": 8,
    "ô nhiễm": 5,
    "nguy hiểm": 8,
    "độc hại": 10,
    "rác thải": 5,
  },

  // AI Priority Score Thresholds
  PRIORITY_THRESHOLDS: {
    URGENT: 70,
    HIGH: 50,
    MEDIUM: 30,
    LOW: 0,
  },

  // AI Priority Score Weights
  PRIORITY_WEIGHTS: {
    KEYWORD_MAX: 30,
    NEARBY_MAX: 40,
    HISTORY_MAX: 30,
  },

  // Water Quality Parameters
  WATER_PARAMETERS: {
    PH: "ph",
    TURBIDITY: "turbidity",
    COD: "cod",
    BOD: "bod",
    COLIFORM: "coliform",
    ASEN: "asen",
    LEAD: "lead",
    DISSOLVED_OXYGEN: "dissolved_oxygen",
    TEMPERATURE: "temperature",
  },

  // Administrative Division Levels
  ADMIN_LEVELS: {
    PROVINCE: "province",
    DISTRICT: "district",
    WARD: "ward",
  },

  // System Config Types
  CONFIG_TYPES: {
    STRING: "string",
    NUMBER: "number",
    BOOLEAN: "boolean",
    JSON: "json",
  },

  // Notification Types
  NOTIFICATION_TYPES: {
    REPORT_NEW: "report_new",
    REPORT_ASSIGNED: "report_assigned",
    REPORT_UPDATED: "report_updated",
    ALERT_CREATED: "alert_created",
    QUALITY_WARNING: "quality_warning",
    QUALITY_DANGER: "quality_danger",
    USER_APPROVED: "user_approved",
    USER_REJECTED: "user_rejected",
  },

  // Email Template Names
  EMAIL_TEMPLATES: {
    REGISTRATION_CONFIRM: "registration_confirm",
    PASSWORD_RESET: "password_reset",
    AGENCY_APPROVAL: "agency_approval",
    REPORT_ASSIGNMENT: "report_assignment",
    ALERT_NOTIFICATION: "alert_notification",
  },

  // File Upload
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_TYPES: ["image/jpeg", "image/jpg", "image/png", "image/gif"],

  // Regex Patterns
  REGEX: {
    EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    PHONE: /^[0-9+\-() ]+$/,
    USERNAME: /^[a-zA-Z0-9_]{3,50}$/,
    PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/,
  },
};
