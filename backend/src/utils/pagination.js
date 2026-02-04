/**
 * Pagination Utility
 * Professional pagination helpers for API responses
 */

/**
 * Create pagination metadata
 * @param {number} total Total number of items
 * @param {number} page Current page
 * @param {number} limit Items per page
 * @param {string} baseUrl Base URL for pagination links
 */
const createPaginationMeta = (total, page, limit, baseUrl = "") => {
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  const meta = {
    total,
    page,
    limit,
    totalPages,
    hasNextPage,
    hasPrevPage,
  };

  // Add navigation links if baseUrl provided
  if (baseUrl) {
    meta.links = {
      self: `${baseUrl}?page=${page}&limit=${limit}`,
      first: `${baseUrl}?page=1&limit=${limit}`,
      last: `${baseUrl}?page=${totalPages}&limit=${limit}`,
    };

    if (hasNextPage) {
      meta.links.next = `${baseUrl}?page=${page + 1}&limit=${limit}`;
    }

    if (hasPrevPage) {
      meta.links.prev = `${baseUrl}?page=${page - 1}&limit=${limit}`;
    }
  }

  return meta;
};

/**
 * Calculate offset for SQL queries
 * @param {number} page Current page
 * @param {number} limit Items per page
 */
const getOffset = (page, limit) => {
  return (page - 1) * limit;
};

/**
 * Parse and validate pagination params from request
 * @param {Object} query Request query params
 * @param {Object} defaults Default values
 */
const parsePaginationParams = (query, defaults = {}) => {
  const defaultPage = defaults.page || 1;
  const defaultLimit = defaults.limit || 20;
  const maxLimit = defaults.maxLimit || 100;

  let page = parseInt(query.page) || defaultPage;
  let limit = parseInt(query.limit) || defaultLimit;

  // Validate bounds
  page = Math.max(1, page);
  limit = Math.min(Math.max(1, limit), maxLimit);

  return {
    page,
    limit,
    offset: getOffset(page, limit),
  };
};

/**
 * Format paginated response
 * @param {Array} data Array of items
 * @param {number} total Total count
 * @param {Object} pagination Pagination params { page, limit }
 */
const formatPaginatedResponse = (data, total, pagination) => {
  const { page, limit } = pagination;
  const totalPages = Math.ceil(total / limit);

  return {
    items: data,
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

module.exports = {
  createPaginationMeta,
  getOffset,
  parsePaginationParams,
  formatPaginatedResponse,
};
