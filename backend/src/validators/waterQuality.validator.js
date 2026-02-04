const Joi = require("joi");

/**
 * Water Quality validators using Joi
 */

const createWaterQualitySchema = Joi.object({
  waterSourceId: Joi.string().uuid().required().messages({
    "string.guid": "Invalid water source ID format",
    "any.required": "Water source ID is required",
  }),
  measuredAt: Joi.date().max("now").required().messages({
    "date.max": "Measurement date cannot be in the future",
    "any.required": "Measurement date is required",
  }),
  ph: Joi.number().min(0).max(14).optional().messages({
    "number.min": "pH must be between 0 and 14",
    "number.max": "pH must be between 0 and 14",
  }),
  turbidity: Joi.number().min(0).optional().messages({
    "number.min": "Turbidity cannot be negative",
  }),
  cod: Joi.number().min(0).optional().messages({
    "number.min": "COD cannot be negative",
  }),
  bod: Joi.number().min(0).optional().messages({
    "number.min": "BOD cannot be negative",
  }),
  coliform: Joi.number().integer().min(0).optional().messages({
    "number.min": "Coliform count cannot be negative",
  }),
  asen: Joi.number().min(0).optional().messages({
    "number.min": "Arsenic level cannot be negative",
  }),
  lead: Joi.number().min(0).optional().messages({
    "number.min": "Lead level cannot be negative",
  }),
  dissolvedOxygen: Joi.number().min(0).optional(),
  temperature: Joi.number().min(-50).max(100).optional(),
  notes: Joi.string().optional().allow(""),
});

const filterWaterQualitySchema = Joi.object({
  waterSourceId: Joi.string().uuid().optional(),
  rating: Joi.string().valid("safe", "warning", "danger").optional(),
  startDate: Joi.date().optional(),
  endDate: Joi.date().min(Joi.ref("startDate")).optional(),
  page: Joi.number().integer().positive().default(1),
  limit: Joi.number().integer().positive().max(100).default(20),
});

module.exports = {
  createWaterQualitySchema,
  filterWaterQualitySchema,
};
