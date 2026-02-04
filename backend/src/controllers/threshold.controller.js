const { ThresholdModel } = require('../models');
const { success, notFound, badRequest } = require('../utils/responseHelper');
const logger = require('../utils/logger');

/**
 * Threshold Controller
 * Manage water quality thresholds (Admin only)
 */
class ThresholdController {
  /**
   * Get all thresholds
   */
  static async getAllThresholds(req, res, next) {
    try {
      const thresholds = await ThresholdModel.getAll();
      return success(res, thresholds, 'Thresholds retrieved successfully');
    } catch (error) {
      logger.error('ThresholdController.getAllThresholds error:', error);
      next(error);
    }
  }
  
  /**
   * Get threshold by parameter
   */
  static async getThresholdByParameter(req, res, next) {
    try {
      const { parameter } = req.params;
      
      const threshold = await ThresholdModel.getByParameter(parameter);
      
      if (!threshold) {
        return notFound(res, 'Threshold not found');
      }
      
      return success(res, threshold, 'Threshold retrieved successfully');
    } catch (error) {
      logger.error('ThresholdController.getThresholdByParameter error:', error);
      next(error);
    }
  }
  
  /**
   * Update threshold (Admin only)
   */
  static async updateThreshold(req, res, next) {
    try {
      // Support both :parameter and :id in route params
      const parameter = req.params.parameter || req.params.id;
      
      // Debug logging
      logger.info(`Threshold update request - parameter: ${parameter}, body:`, req.body);
      
      // Support both camelCase and snake_case in request body
      const {
        safeMin, safe_min,
        safeMax, safe_max,
        warningMin, warning_min,
        warningMax, warning_max,
        dangerMin, danger_min,
        dangerMax, danger_max,
        dangerThresholdLow, danger_threshold_low,
        dangerThresholdHigh, danger_threshold_high
      } = req.body;
      
      // Normalize to camelCase
      const normalizedData = {
        safeMin: safeMin !== undefined ? safeMin : safe_min,
        safeMax: safeMax !== undefined ? safeMax : safe_max,
        warningMin: warningMin !== undefined ? warningMin : warning_min,
        warningMax: warningMax !== undefined ? warningMax : warning_max,
        dangerThresholdLow: dangerMin !== undefined ? dangerMin : (danger_min !== undefined ? danger_min : danger_threshold_low),
        dangerThresholdHigh: dangerMax !== undefined ? dangerMax : (danger_max !== undefined ? danger_max : danger_threshold_high),
      };
      
      // Validate at least one field is provided
      if (
        normalizedData.safeMin === undefined &&
        normalizedData.safeMax === undefined &&
        normalizedData.warningMin === undefined &&
        normalizedData.warningMax === undefined &&
        normalizedData.dangerThresholdLow === undefined &&
        normalizedData.dangerThresholdHigh === undefined
      ) {
        return badRequest(res, 'At least one threshold value must be provided');
      }
      
      const threshold = await ThresholdModel.update(parameter, normalizedData);
      
      if (!threshold) {
        return notFound(res, 'Threshold not found');
      }
      
      logger.info(`Threshold ${parameter} updated by ${req.user.username}`);
      
      return success(res, threshold, 'Threshold updated successfully');
    } catch (error) {
      logger.error('ThresholdController.updateThreshold error:', error);
      next(error);
    }
  }
}

module.exports = ThresholdController;