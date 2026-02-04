const config = require('../config/config');

/**
 * Get date range helper
 */
const getDateRange = (period) => {
  const now = new Date();
  let startDate, endDate;

  switch (period) {
    case 'today':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      endDate = now;
      break;
    case 'week':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      endDate = now;
      break;
    case 'month':
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      endDate = now;
      break;
    case 'year':
      startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      endDate = now;
      break;
    default:
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      endDate = now;
  }

  return { startDate, endDate };
};

/**
 * Get current datetime in Vietnam timezone (UTC+7)
 * Returns SQL Server compatible datetime string
 */
const getVietnamDateTime = () => {
  const now = new Date();
  // Add timezone offset (7 hours for Vietnam)
  const vietnamTime = new Date(now.getTime() + (config.database.timezoneOffset * 60 * 1000));
  return vietnamTime.toISOString().slice(0, 19).replace('T', ' ');
};

/**
 * Convert Date to Vietnam timezone
 */
const toVietnamTime = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  const vietnamTime = new Date(d.getTime() + (config.database.timezoneOffset * 60 * 1000));
  return vietnamTime;
};

/**
 * Format date to SQL Server datetime format in Vietnam timezone
 */
const formatForSQL = (date) => {
  const vietnamTime = toVietnamTime(date);
  return vietnamTime.toISOString().slice(0, 19).replace('T', ' ');
};

module.exports = {
  getDateRange,
  getVietnamDateTime,
  toVietnamTime,
  formatForSQL,
};
