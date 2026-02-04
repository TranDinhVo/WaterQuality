const { WaterQualityModel, WaterSourceModel, AlertModel } = require('../models');
const QualityEvaluationService = require('../services/qualityEvaluation.service');
const NotificationService = require('../services/notification.service');
const { success, created, badRequest, notFound } = require('../utils/responseHelper');
const logger = require('../utils/logger');

/**
 * Water Quality Controller
 * ✅ REFACTORED: Moved business logic to QualityEvaluationService
 */
class WaterQualityController {
  /**
   * Input water quality measurement data
   */
  static async inputQualityData(req, res, next) {
    try {
      const {
        waterSourceId,
        measuredAt,
        ph,
        turbidity,
        cod,
        bod,
        coliform,
        asen,
        lead,
        dissolvedOxygen,
        temperature,
        notes
      } = req.body;
      
      // Verify water source exists
      const waterSource = await WaterSourceModel.findById(waterSourceId);
      if (!waterSource) {
        return notFound(res, 'Water source not found');
      }
      
      // ✅ REFACTORED: Use service instead of inline logic
      const evaluation = await QualityEvaluationService.evaluateQuality({
        ph,
        turbidity,
        cod,
        bod,
        coliform,
        asen,
        lead,
        dissolvedOxygen,
        temperature
      });
      
      // Create quality record
      const qualityData = await WaterQualityModel.create({
        waterSourceId,
        measuredAt,
        measuredBy: req.user.id,
        ph,
        turbidity,
        cod,
        bod,
        coliform,
        asen,
        lead,
        dissolvedOxygen,
        temperature,
        overallRating: evaluation.overallRating,
        exceededParameters: evaluation.exceededParams.join(', '),
        notes
      });
      
      // Update water source latest quality
      await WaterSourceModel.updateLatestQuality(
        waterSourceId,
        evaluation.overallRating,
        measuredAt
      );
      
      // Create alert if needed
      if (evaluation.overallRating === 'danger' || evaluation.overallRating === 'warning') {
        const alert = await AlertModel.create({
          waterSourceId,
          waterQualityId: qualityData.id,
          alertType: 'quality_threshold_exceeded',
          severity: evaluation.overallRating,
          parametersExceeded: evaluation.exceededParams.join(', '),
          message: `Chất lượng nước ${evaluation.overallRating === 'danger' ? 'nguy hiểm' : 'cảnh báo'} tại ${waterSource.name}`
        });
        
        // Notify subscribed users
        await NotificationService.notifyQualityAlert(alert);
      }
      
      // Get summary with recommendations
      const summary = QualityEvaluationService.getQualitySummary(evaluation);
      
      logger.info(`Quality data recorded for ${waterSource.name}: ${evaluation.overallRating}`);
      
      return created(res, {
        qualityData,
        evaluation: summary
      }, 'Quality data recorded successfully');
      
    } catch (error) {
      logger.error('WaterQualityController.inputQualityData error:', error);
      next(error);
    }
  }
  
  /**
   * Search quality data
   */
  static async searchQualityData(req, res, next) {
    try {
      const {
        waterSourceId,
        rating,
        startDate,
        endDate,
        page = 1,
        limit = 20
      } = req.query;
      
      const filters = {};
      
      if (waterSourceId) filters.waterSourceId = waterSourceId;
      if (rating) filters.rating = rating;
      if (startDate) filters.startDate = startDate;
      if (endDate) filters.endDate = endDate;
      
      const results = await WaterQualityModel.search(filters, {
        page: parseInt(page),
        limit: parseInt(limit)
      });
      
      return success(res, results, 'Quality data retrieved successfully');
      
    } catch (error) {
      logger.error('WaterQualityController.searchQualityData error:', error);
      next(error);
    }
  }
  
  /**
   * Get quality data by ID
   */
  static async getQualityById(req, res, next) {
    try {
      const { id } = req.params;
      
      const qualityData = await WaterQualityModel.findById(id);
      if (!qualityData) {
        return notFound(res, 'Quality record not found');
      }
      
      return success(res, qualityData, 'Quality data retrieved successfully');
      
    } catch (error) {
      logger.error('WaterQualityController.getQualityById error:', error);
      next(error);
    }
  }
  
  /**
   * Get quality history for a water source
   */
  static async getQualityHistory(req, res, next) {
    try {
      const { waterSourceId } = req.params;
      const { page = 1, limit = 20 } = req.query;
      
      const waterSource = await WaterSourceModel.findById(waterSourceId);
      if (!waterSource) {
        return notFound(res, 'Water source not found');
      }
      
      const history = await WaterQualityModel.getByWaterSourceId(waterSourceId, {
        page: parseInt(page),
        limit: parseInt(limit)
      });
      
      return success(res, history, 'Quality history retrieved successfully');
      
    } catch (error) {
      logger.error('WaterQualityController.getQualityHistory error:', error);
      next(error);
    }
  }
  
  /**
   * Compare quality between two measurements
   */
  static async compareQuality(req, res, next) {
    try {
      const { currentId, previousId } = req.query;
      
      if (!currentId || !previousId) {
        return badRequest(res, 'Both currentId and previousId are required');
      }
      
      const current = await WaterQualityModel.findById(currentId);
      const previous = await WaterQualityModel.findById(previousId);
      
      if (!current || !previous) {
        return notFound(res, 'One or both quality records not found');
      }
      
      const comparison = QualityEvaluationService.compareQuality(current, previous);
      
      return success(res, {
        current,
        previous,
        comparison
      }, 'Quality comparison completed');
      
    } catch (error) {
      logger.error('WaterQualityController.compareQuality error:', error);
      next(error);
    }
  }
}

module.exports = WaterQualityController;