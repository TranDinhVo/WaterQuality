const Joi = require("joi");

/**
 * Water Source validators using Joi
 */

const createWaterSourceSchema = Joi.object({
  name: Joi.string().max(255).required().messages({
    "any.required": "Water source name is required",
  }),
  type: Joi.string()
    .valid("river", "lake", "well", "stream", "canal")
    .required()
    .messages({
      "any.only": "Type must be river, lake, well, stream, or canal",
      "any.required": "Water source type is required",
    }),
  province: Joi.string().max(100).required().messages({
    "any.required": "Province is required",
  }),
  district: Joi.string().max(100).required().messages({
    "any.required": "District is required",
  }),
  ward: Joi.string().max(100).optional().allow(""),
  address: Joi.string().max(500).optional().allow(""),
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
  description: Joi.string().optional().allow(""),
  capacity: Joi.number().positive().optional(),
});

const updateWaterSourceSchema = Joi.object({
  name: Joi.string().max(255).optional(),
  type: Joi.string().valid("river", "lake", "well", "stream", "canal").optional(),
  description: Joi.string().optional().allow(""),
  capacity: Joi.number().positive().optional(),
});

const nearbyQuerySchema = Joi.object({
  lat: Joi.number().min(-90).max(90).optional(),
  lng: Joi.number().min(-180).max(180).optional(),
  latitude: Joi.number().min(-90).max(90).optional(),
  longitude: Joi.number().min(-180).max(180).optional(),
  radius: Joi.number().positive().max(100).default(10),
  limit: Joi.number().integer().positive().max(100).default(20),
}).or("lat", "latitude").or("lng", "longitude");

module.exports = {
  createWaterSourceSchema,
  updateWaterSourceSchema,
  nearbyQuerySchema,
};
