const Joi = require("joi");

/**
 * Report validators using Joi
 */

const createReportSchema = Joi.object({
  waterSourceId: Joi.string().uuid().optional(),
  latitude: Joi.number().min(-90).max(90).required().messages({
    "number.min": "Latitude must be between -90 and 90",
    "number.max": "Latitude must be between -90 and 90",
    "any.required": "Latitude is required",
  }),
  longitude: Joi.number().min(-180).max(180).required().messages({
    "number.min": "Longitude must be between -180 and 180",
    "number.max": "Longitude must be between -180 and 180",
    "any.required": "Longitude is required",
  }),
  province: Joi.string().max(100).optional(),
  district: Joi.string().max(100).optional(),
  description: Joi.string().min(10).max(2000).required().messages({
    "string.min": "Description must be at least 10 characters",
    "string.max": "Description cannot exceed 2000 characters",
    "any.required": "Description is required",
  }),
  imageUrl: Joi.string().uri().optional().allow(""),
});

const updateReportStatusSchema = Joi.object({
  status: Joi.string()
    .valid("new", "processing", "checked", "completed")
    .required()
    .messages({
      "any.only": "Status must be new, processing, checked, or completed",
      "any.required": "Status is required",
    }),
  processingNotes: Joi.string().max(2000).optional().allow(""),
});

const assignReportSchema = Joi.object({
  assignedTo: Joi.string().uuid().required().messages({
    "string.guid": "Invalid user ID format",
    "any.required": "Assigned user ID is required",
  }),
});

const filterReportsSchema = Joi.object({
  status: Joi.string().valid("new", "processing", "checked", "completed").optional(),
  priority: Joi.string().valid("urgent", "high", "medium", "low").optional(),
  province: Joi.string().max(100).optional(),
  district: Joi.string().max(100).optional(),
  startDate: Joi.date().optional(),
  endDate: Joi.date().min(Joi.ref("startDate")).optional(),
  page: Joi.number().integer().positive().default(1),
  limit: Joi.number().integer().positive().max(100).default(20),
});

module.exports = {
  createReportSchema,
  updateReportStatusSchema,
  assignReportSchema,
  filterReportsSchema,
};
