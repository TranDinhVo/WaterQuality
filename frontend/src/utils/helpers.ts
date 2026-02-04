import {
  REPORT_STATUS_COLORS,
  REPORT_STATUS_LABELS,
  PRIORITY_COLORS,
  PRIORITY_LABELS,
  QUALITY_COLORS,
  QUALITY_LABELS,
  USER_ROLE_LABELS,
  USER_STATUS_COLORS,
  USER_STATUS_LABELS,
  WATER_SOURCE_TYPE_LABELS,
  ALERT_SEVERITY_COLORS,
  ALERT_SEVERITY_LABELS,
  ALERT_STATUS_LABELS,
} from './constants';

/**
 * Get status color for reports
 */
export const getStatusColor = (status: string): string => {
  return REPORT_STATUS_COLORS[status] || 'default';
};

/**
 * Get status label for reports
 */
export const getStatusLabel = (status: string): string => {
  return REPORT_STATUS_LABELS[status] || status;
};

/**
 * Get priority color
 */
export const getPriorityColor = (priority: string): string => {
  return PRIORITY_COLORS[priority] || 'default';
};

/**
 * Get priority label
 */
export const getPriorityLabel = (priority: string): string => {
  return PRIORITY_LABELS[priority] || priority;
};

/**
 * Get quality color
 */
export const getQualityColor = (rating: string): string => {
  return QUALITY_COLORS[rating] || 'default';
};

/**
 * Get quality label
 */
export const getQualityLabel = (rating: string): string => {
  return QUALITY_LABELS[rating] || rating;
};

/**
 * Get user role label
 */
export const getRoleLabel = (role: string): string => {
  return USER_ROLE_LABELS[role] || role;
};

/**
 * Get user status color
 */
export const getUserStatusColor = (status: string): string => {
  return USER_STATUS_COLORS[status] || 'default';
};

/**
 * Get user status label
 */
export const getUserStatusLabel = (status: string): string => {
  return USER_STATUS_LABELS[status] || status;
};

/**
 * Get water source type label
 */
export const getWaterSourceTypeLabel = (type: string): string => {
  return WATER_SOURCE_TYPE_LABELS[type] || type;
};

/**
 * Get alert severity color
 */
export const getAlertSeverityColor = (severity: string): string => {
  return ALERT_SEVERITY_COLORS[severity] || 'default';
};

/**
 * Get alert severity label
 */
export const getAlertSeverityLabel = (severity: string): string => {
  return ALERT_SEVERITY_LABELS[severity] || severity;
};

/**
 * Get alert status label
 */
export const getAlertStatusLabel = (status: string): string => {
  return ALERT_STATUS_LABELS[status] || status;
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text: string, maxLength: number = 100): string => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Generate query string from object
 */
export const toQueryString = (params: Record<string, any>): string => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  });
  return searchParams.toString();
};

/**
 * Deep clone object
 */
export const deepClone = <T>(obj: T): T => {
  return JSON.parse(JSON.stringify(obj));
};

/**
 * Check if object is empty
 */
export const isEmpty = (obj: Record<string, any>): boolean => {
  return Object.keys(obj).length === 0;
};

/**
 * Get initials from name
 */
export const getInitials = (name: string): string => {
  if (!name) return '';
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

/**
 * Debounce function
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), wait);
  };
};

/**
 * Sleep function
 */
export const sleep = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

/**
 * Download file from blob
 */
export const downloadFile = (blob: Blob, filename: string): void => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};
