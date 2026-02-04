const { validationResult } = require("express-validator");
const Joi = require("joi");
const { badRequest } = require("../utils/responseHelper");

/**
 * Express-validator result handler
 * Use after express-validator checks
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return badRequest(res, "Validation failed", errors.array());
  }

  next();
};

/**
 * Joi validation middleware factory
 * @param {Joi.Schema} schema Joi schema to validate against
 * @param {string} property Request property to validate ('body', 'query', 'params')
 */
const validate = (schema, property = "body") => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));

      return badRequest(res, "Validation failed", errors);
    }

    // Replace with validated and sanitized value
    req[property] = value;
    next();
  };
};

/**
 * Pagination middleware
 * Parses and validates pagination parameters
 */
const pagination = (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;

  // Validate bounds
  req.pagination = {
    page: Math.max(1, page),
    limit: Math.min(Math.max(1, limit), 100), // Max 100 items per page
  };

  next();
};

/**
 * UUID parameter validation middleware
 * @param {string} paramName Parameter name to validate
 */
const validateUUID = (paramName = "id") => {
  return (req, res, next) => {
    const uuid = req.params[paramName];
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuid || !uuidRegex.test(uuid)) {
      return badRequest(res, `Invalid ${paramName} format`);
    }

    next();
  };
};

module.exports = {
  handleValidationErrors,
  validate,
  pagination,
  validateUUID,
};
