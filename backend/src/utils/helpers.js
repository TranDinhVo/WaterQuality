const crypto = require("crypto");

/**
 * Calculate distance between two coordinates (Haversine formula)
 */
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth radius in km
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRadians = (degrees) => {
  return (degrees * Math.PI) / 180;
};

/**
 * Generate unique code with prefix
 * Example: BC000001, BC000002
 */
const generateCode = (prefix, length = 6) => {
  const random = Math.floor(Math.random() * Math.pow(10, length));
  return `${prefix}${String(random).padStart(length, "0")}`;
};

/**
 * Generate verification token
 */
const generateToken = (length = 32) => {
  return crypto.randomBytes(length).toString("hex");
};

/**
 * Format date to Vietnamese format
 */
const formatDate = (date, includeTime = true) => {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  if (!includeTime) {
    return `${day}/${month}/${year}`;
  }

  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const seconds = String(d.getSeconds()).padStart(2, "0");

  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
};

/**
 * Clean object (remove undefined/null values)
 */
const cleanObject = (obj) => {
  return Object.fromEntries(
    Object.entries(obj).filter(([_, v]) => v != null && v !== "")
  );
};

/**
 * Paginate array
 */
const paginateArray = (array, page = 1, limit = 20) => {
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;

  return {
    data: array.slice(startIndex, endIndex),
    pagination: {
      page,
      limit,
      total: array.length,
      totalPages: Math.ceil(array.length / limit),
    },
  };
};

/**
 * Sleep utility
 */
const sleep = (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

/**
 * Sanitize string for SQL
 */
const sanitizeString = (str) => {
  if (typeof str !== "string") return str;
  return str.replace(/'/g, "''");
};

/**
 * Generate UUID v4
 */
const generateUUID = () => {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

/**
 * Parse query string to filters
 */
const parseFilters = (query) => {
  const filters = {};

  Object.keys(query).forEach((key) => {
    if (query[key] && query[key] !== "" && query[key] !== "undefined") {
      filters[key] = query[key];
    }
  });

  return filters;
};

/**
 * Convert camelCase to snake_case
 */
const camelToSnake = (str) => {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
};

/**
 * Convert snake_case to camelCase
 */
const snakeToCamel = (str) => {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
};

/**
 * Convert object keys from snake_case to camelCase
 */
const toCamelCase = (obj) => {
  if (Array.isArray(obj)) {
    return obj.map((item) => toCamelCase(item));
  }

  if (obj !== null && typeof obj === "object") {
    return Object.keys(obj).reduce((acc, key) => {
      acc[snakeToCamel(key)] = toCamelCase(obj[key]);
      return acc;
    }, {});
  }

  return obj;
};

/**
 * Convert object keys from camelCase to snake_case
 */
const toSnakeCase = (obj) => {
  if (Array.isArray(obj)) {
    return obj.map((item) => toSnakeCase(item));
  }

  if (obj !== null && typeof obj === "object") {
    return Object.keys(obj).reduce((acc, key) => {
      acc[camelToSnake(key)] = toSnakeCase(obj[key]);
      return acc;
    }, {});
  }

  return obj;
};

/**
 * Parse pagination parameters from query
 */
const parsePagination = (query, defaults = {}) => {
  const defaultPage = defaults.page || 1;
  const defaultLimit = defaults.limit || 20;
  const maxLimit = defaults.maxLimit || 100;

  let page = parseInt(query.page) || defaultPage;
  let limit = parseInt(query.limit) || defaultLimit;

  // Validate bounds
  page = Math.max(1, page);
  limit = Math.min(Math.max(1, limit), maxLimit);
  const offset = (page - 1) * limit;

  return { page, limit, offset };
};

/**
 * Build pagination response with professional format
 */
const buildPaginationResponse = (data, total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      from: data.length > 0 ? (page - 1) * limit + 1 : 0,
      to: data.length > 0 ? (page - 1) * limit + data.length : 0,
    },
  };
};
/**
 * Sanitize filename for safe file storage
 * @param {string} filename Original filename
 * @returns {string} Sanitized filename
 */
const sanitizeFilename = (filename) => {
  if (!filename || typeof filename !== 'string') {
    return 'file';
  }
  
  return filename
    // Remove path separators
    .replace(/[/\\]/g, '')
    // Replace invalid characters with underscore
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    // Remove multiple consecutive underscores
    .replace(/_{2,}/g, '_')
    // Remove leading/trailing underscores
    .replace(/^_+|_+$/g, '')
    // Convert to lowercase
    .toLowerCase()
    // Limit length to 100 characters
    .substring(0, 100)
    // Ensure not empty
    || 'file';
};


module.exports = {
  calculateDistance,
  generateCode,
  generateToken,
  formatDate,
  cleanObject,
  paginateArray,
  sleep,
  sanitizeString,
  generateUUID,
  parseFilters,
  camelToSnake,
  snakeToCamel,
  toCamelCase,
  toSnakeCase,
  parsePagination,
  buildPaginationResponse,
  sanitizeFilename
};
