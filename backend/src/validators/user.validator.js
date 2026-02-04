const Joi = require("joi");

/**
 * User validators using Joi
 */

const updateProfileSchema = Joi.object({
  fullName: Joi.string().max(255).optional(),
  phone: Joi.string()
    .pattern(/^[0-9]{10,11}$/)
    .optional()
    .allow("")
    .messages({
      "string.pattern.base": "Phone number must be 10-11 digits",
    }),
  avatarUrl: Joi.string().optional().allow(""),
  agencyName: Joi.string().max(255).optional().allow(""),
  managedArea: Joi.string().max(100).optional().allow(""),
});

const updateUserStatusSchema = Joi.object({
  status: Joi.string()
    .valid("active", "locked", "pending")
    .required()
    .messages({
      "any.only": "Status must be active, locked, or pending",
      "any.required": "Status is required",
    }),
});

const createUserSchema = Joi.object({
  username: Joi.string()
    .alphanum()
    .min(3)
    .max(50)
    .required()
    .messages({
      "string.min": "Username must be at least 3 characters",
      "string.max": "Username cannot exceed 50 characters",
      "any.required": "Username is required",
    }),
  email: Joi.string()
    .email()
    .required()
    .messages({
      "string.email": "Invalid email format",
      "any.required": "Email is required",
    }),
  password: Joi.string().min(8).required(),
  fullName: Joi.string().max(255).optional(),
  phone: Joi.string()
    .pattern(/^[0-9]{10,11}$/)
    .optional(),
  role: Joi.string().valid("user", "agency", "admin").default("user"),
  agencyName: Joi.string().max(255).optional(),
  managedArea: Joi.string().max(100).optional(),
});

module.exports = {
  updateProfileSchema,
  updateUserStatusSchema,
  createUserSchema,
};
