const { UserModel } = require("../models");
const { forbidden } = require("../utils/responseHelper");
const logger = require("../utils/logger");

/**
 * Check if user has specific permission
 * @param {string} module Module name
 * @param {string} action Action name
 */
const hasPermission = (module, action) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return forbidden(res, "Authentication required");
      }

      // Admin has all permissions
      if (req.user.role === "admin") {
        return next();
      }

      // Check user permission
      const hasPerm = await UserModel.hasPermission(req.user.id, module, action);

      if (!hasPerm) {
        return forbidden(
          res,
          `You do not have permission to ${action} ${module}`
        );
      }

      next();
    } catch (error) {
      logger.error("Permission check error:", error);
      next(error);
    }
  };
};

/**
 * Check if user owns the resource or is admin
 * @param {Function} getResourceOwnerId Function to get resource owner ID from request
 */
const isOwnerOrAdmin = (getResourceOwnerId) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return forbidden(res, "Authentication required");
      }

      // Admin can access everything
      if (req.user.role === "admin") {
        return next();
      }

      const ownerId = await getResourceOwnerId(req);

      if (ownerId !== req.user.id) {
        return forbidden(res, "You can only access your own resources");
      }

      next();
    } catch (error) {
      logger.error("Owner check error:", error);
      next(error);
    }
  };
};

/**
 * Check if user manages the area
 * Used for agency users to access resources in their managed area
 */
const managesArea = (getResourceProvince) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return forbidden(res, "Authentication required");
      }

      // Admin can access everything
      if (req.user.role === "admin") {
        return next();
      }

      // Agency users can only access their managed area
      if (req.user.role === "agency") {
        const resourceProvince = await getResourceProvince(req);

        if (req.user.managed_area && resourceProvince !== req.user.managed_area) {
          return forbidden(res, "You can only access resources in your managed area");
        }
      }

      next();
    } catch (error) {
      logger.error("Area check error:", error);
      next(error);
    }
  };
};

module.exports = {
  hasPermission,
  isOwnerOrAdmin,
  managesArea,
};
