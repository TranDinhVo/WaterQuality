/**
 * Standard response helper functions
 * Consistent API response format
 */

/**
 * Success response (200)
 */
const success = (res, data = null, message = "Success") => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.status(200).json({
    success: true,
    message,
    data,
  });
};

/**
 * Created response (201)
 */
const created = (res, data = null, message = "Created successfully") => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.status(201).json({
    success: true,
    message,
    data,
  });
};

/**
 * Bad Request response (400)
 */
const badRequest = (res, message = "Bad request", errors = null) => {
  const response = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(400).json(response);
};

/**
 * Unauthorized response (401)
 */
const unauthorized = (res, message = "Unauthorized") => {
  return res.status(401).json({
    success: false,
    message,
  });
};

/**
 * Forbidden response (403)
 */
const forbidden = (res, message = "Forbidden") => {
  return res.status(403).json({
    success: false,
    message,
  });
};

/**
 * Not Found response (404)
 */
const notFound = (res, message = "Not found") => {
  return res.status(404).json({
    success: false,
    message,
  });
};

/**
 * Conflict response (409)
 */
const conflict = (res, message = "Conflict") => {
  return res.status(409).json({
    success: false,
    message,
  });
};

/**
 * Unprocessable Entity response (422)
 */
const unprocessableEntity = (
  res,
  message = "Unprocessable entity",
  errors = null
) => {
  const response = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(422).json(response);
};

/**
 * Internal Server Error response (500)
 */
const serverError = (res, message = "Internal server error", error = null) => {
  const response = {
    success: false,
    message,
  };

  // Only include error details in development
  if (process.env.NODE_ENV === "development" && error) {
    response.error = {
      message: error.message,
      stack: error.stack,
    };
  }

  return res.status(500).json(response);
};

/**
 * Paginated response
 */
const paginated = (res, data, pagination, message = "Success") => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination,
  });
};

/**
 * No Content response (204)
 */
const noContent = (res) => {
  return res.status(204).send();
};

module.exports = {
  success,
  created,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict,
  unprocessableEntity,
  serverError,
  paginated,
  noContent,
};
