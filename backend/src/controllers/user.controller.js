const bcrypt = require("bcryptjs");
const { UserModel } = require("../models");
const { success, badRequest, notFound } = require("../utils/responseHelper");
const config = require("../config/config");
const logger = require("../utils/logger");

class UserController {
  /**
   * Get current user profile
   */
  static async getProfile(req, res, next) {
    try {
      const user = await UserModel.findById(req.user.id);

      if (!user) {
        return notFound(res, "User not found");
      }

      // Remove sensitive data
      const { password_hash, verification_token, password_reset_token, ...profile } = user;

      return success(res, profile);
    } catch (error) {
      logger.error("UserController.getProfile error:", error);
      next(error);
    }
  }

  /**
   * Update user profile
   */
  static async updateProfile(req, res, next) {
    try {
      const { fullName, phone, avatarUrl, agencyName, managedArea } = req.body;
      
      logger.info("UpdateProfile request:", { 
        userId: req.user.id, 
        data: { fullName, phone, avatarUrl, agencyName, managedArea } 
      });

      const updatedUser = await UserModel.update(req.user.id, {
        fullName,
        phone,
        avatarUrl,
        agencyName,
        managedArea,
      });

      logger.info("UpdateProfile result:", updatedUser);

      if (!updatedUser) {
        return badRequest(res, "No fields to update");
      }

      // Remove sensitive data
      const { password_hash, verification_token, password_reset_token, ...profile } = updatedUser;

      return success(res, profile, "Profile updated successfully");
    } catch (error) {
      logger.error("UserController.updateProfile error:", error);
      next(error);
    }
  }

  /**
   * Change password
   */
  static async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;

      // Validate input
      if (!currentPassword || !newPassword) {
        return badRequest(res, "Current password and new password are required");
      }

      // Validate new password length
      if (newPassword.length < config.security.passwordMinLength) {
        return badRequest(
          res,
          `Password must be at least ${config.security.passwordMinLength} characters`
        );
      }

      // Get user with password hash
      const user = await UserModel.findById(req.user.id);

      if (!user) {
        return notFound(res, "User not found");
      }

      // Verify current password
      const isMatch = await bcrypt.compare(currentPassword, user.password_hash);

      if (!isMatch) {
        return badRequest(res, "Current password is incorrect");
      }

      // Hash new password
      const passwordHash = await bcrypt.hash(
        newPassword,
        config.security.bcryptRounds
      );

      // Update password
      await UserModel.update(req.user.id, { passwordHash });

      return success(res, null, "Password changed successfully");
    } catch (error) {
      logger.error("UserController.changePassword error:", error);
      next(error);
    }
  }
}

module.exports = UserController;
