const { ThresholdModel } = require('../models');
const logger = require('../utils/logger');

/**
 * Quality Evaluation Service
 * Tách business logic từ controller ra service
 */
class QualityEvaluationService {
  /**
   * Evaluate water quality based on parameters and thresholds
   * @param {Object} parameters - Water quality parameters
   * @returns {Object} Evaluation results
   */
  static async evaluateQuality(parameters) {
    try {
      // Get all thresholds
      const thresholds = await ThresholdModel.getAll();
      const thresholdMap = {};
      
      thresholds.forEach(t => {
        thresholdMap[t.parameter] = t;
      });
      
      let overallRating = 'safe';
      const exceededParams = [];
      const evaluationDetails = {};
      
      // Evaluate each parameter
      const parameterList = [
        { key: 'ph', value: parameters.ph },
        { key: 'turbidity', value: parameters.turbidity },
        { key: 'cod', value: parameters.cod },
        { key: 'bod', value: parameters.bod },
        { key: 'coliform', value: parameters.coliform },
        { key: 'asen', value: parameters.asen },
        { key: 'lead', value: parameters.lead },
        { key: 'dissolved_oxygen', value: parameters.dissolvedOxygen || parameters.dissolved_oxygen },
        { key: 'temperature', value: parameters.temperature }
      ];
      
      for (const param of parameterList) {
        if (param.value === null || param.value === undefined) continue;
        if (!thresholdMap[param.key]) continue;
        
        const threshold = thresholdMap[param.key];
        const evaluation = this.evaluateParameter(param.key, param.value, threshold);
        
        evaluationDetails[param.key] = evaluation;
        
        // Update overall rating
        if (evaluation.status === 'danger') {
          overallRating = 'danger';
          exceededParams.push(param.key);
        } else if (evaluation.status === 'warning' && overallRating !== 'danger') {
          overallRating = 'warning';
          exceededParams.push(param.key);
        }
      }
      
      return {
        overallRating,
        exceededParams,
        evaluationDetails
      };
    } catch (error) {
      logger.error('QualityEvaluationService.evaluateQuality error:', error);
      throw error;
    }
  }
  
  /**
   * Evaluate single parameter against threshold
   * @param {string} parameter - Parameter name
   * @param {number} value - Parameter value
   * @param {Object} threshold - Threshold object
   * @returns {Object} Evaluation result
   */
  static evaluateParameter(parameter, value, threshold) {
    const evaluation = {
      parameter,
      value,
      status: 'safe',
      message: '',
      thresholdInfo: {
        safe_min: threshold.safe_min,
        safe_max: threshold.safe_max,
        warning_min: threshold.warning_min,
        warning_max: threshold.warning_max,
        danger_threshold_low: threshold.danger_threshold_low,
        danger_threshold_high: threshold.danger_threshold_high
      }
    };
    
    // Check danger thresholds first
    if (threshold.danger_threshold_high !== null && value > threshold.danger_threshold_high) {
      evaluation.status = 'danger';
      evaluation.message = `Vượt ngưỡng nguy hiểm cao (> ${threshold.danger_threshold_high})`;
      return evaluation;
    }
    
    if (threshold.danger_threshold_low !== null && value < threshold.danger_threshold_low) {
      evaluation.status = 'danger';
      evaluation.message = `Dưới ngưỡng nguy hiểm thấp (< ${threshold.danger_threshold_low})`;
      return evaluation;
    }
    
    // Check warning thresholds
    if (threshold.warning_max !== null && value > threshold.warning_max) {
      evaluation.status = 'warning';
      evaluation.message = `Vượt ngưỡng cảnh báo cao (> ${threshold.warning_max})`;
      return evaluation;
    }
    
    if (threshold.warning_min !== null && value < threshold.warning_min) {
      evaluation.status = 'warning';
      evaluation.message = `Dưới ngưỡng cảnh báo thấp (< ${threshold.warning_min})`;
      return evaluation;
    }
    
    // Check safe range
    if (threshold.safe_max !== null && value > threshold.safe_max) {
      evaluation.status = 'warning';
      evaluation.message = `Vượt giới hạn an toàn cao (> ${threshold.safe_max})`;
      return evaluation;
    }
    
    if (threshold.safe_min !== null && value < threshold.safe_min) {
      evaluation.status = 'warning';
      evaluation.message = `Dưới giới hạn an toàn thấp (< ${threshold.safe_min})`;
      return evaluation;
    }
    
    // Safe range
    evaluation.message = 'Trong giới hạn an toàn';
    return evaluation;
  }
  
  /**
   * Get quality summary with recommendations
   * @param {Object} evaluation - Evaluation results
   * @returns {Object} Quality summary
   */
  static getQualitySummary(evaluation) {
    const { overallRating, exceededParams, evaluationDetails } = evaluation;
    
    const summary = {
      rating: overallRating,
      ratingText: this.getRatingText(overallRating),
      exceededCount: exceededParams.length,
      exceededParameters: exceededParams,
      recommendations: this.generateRecommendations(overallRating, exceededParams, evaluationDetails)
    };
    
    return summary;
  }
  
  /**
   * Get rating text in Vietnamese
   * @param {string} rating - Rating level
   * @returns {string} Rating text
   */
  static getRatingText(rating) {
    const ratingTexts = {
      'safe': 'An toàn',
      'warning': 'Cảnh báo',
      'danger': 'Nguy hiểm'
    };
    return ratingTexts[rating] || 'Không xác định';
  }
  
  /**
   * Generate recommendations based on evaluation
   * @param {string} rating - Overall rating
   * @param {Array} exceededParams - Exceeded parameters
   * @param {Object} details - Evaluation details
   * @returns {Array} Recommendations
   */
  static generateRecommendations(rating, exceededParams, details) {
    const recommendations = [];
    
    if (rating === 'danger') {
      recommendations.push({
        priority: 'urgent',
        action: 'Cần xử lý khẩn cấp nguồn nước này',
        description: 'Chất lượng nước ở mức nguy hiểm, không sử dụng cho sinh hoạt'
      });
      
      recommendations.push({
        priority: 'urgent',
        action: 'Thông báo ngay cho cơ quan chức năng',
        description: 'Báo cáo cho Sở Tài nguyên và Môi trường địa phương'
      });
      
      recommendations.push({
        priority: 'high',
        action: 'Cách ly nguồn nước',
        description: 'Ngăn chặn người dân sử dụng nguồn nước này'
      });
    } else if (rating === 'warning') {
      recommendations.push({
        priority: 'high',
        action: 'Theo dõi chặt chẽ chất lượng nước',
        description: 'Tăng tần suất kiểm tra và giám sát'
      });
      
      recommendations.push({
        priority: 'medium',
        action: 'Xử lý trước khi sử dụng',
        description: 'Cần xử lý nước qua hệ thống lọc trước khi sử dụng'
      });
      
      recommendations.push({
        priority: 'medium',
        action: 'Kiểm tra nguồn gây ô nhiễm',
        description: 'Tìm và xử lý nguồn gây ô nhiễm trong khu vực'
      });
    } else {
      recommendations.push({
        priority: 'low',
        action: 'Chất lượng nước đạt chuẩn',
        description: 'Nguồn nước an toàn cho sử dụng sinh hoạt'
      });
      
      recommendations.push({
        priority: 'low',
        action: 'Tiếp tục giám sát định kỳ',
        description: 'Duy trì lịch kiểm tra chất lượng nước định kỳ'
      });
    }
    
    // Add parameter-specific recommendations
    if (exceededParams.includes('ph')) {
      const phDetail = details.ph;
      if (phDetail.value < 6.5) {
        recommendations.push({
          priority: 'medium',
          action: 'Xử lý pH thấp',
          description: 'Nước có tính axit, cần thêm chất kiềm để điều chỉnh pH'
        });
      } else if (phDetail.value > 8.5) {
        recommendations.push({
          priority: 'medium',
          action: 'Xử lý pH cao',
          description: 'Nước có tính kiềm, cần thêm chất axit để điều chỉnh pH'
        });
      }
    }
    
    if (exceededParams.includes('coliform')) {
      recommendations.push({
        priority: 'high',
        action: 'Khử trùng nước',
        description: 'Nước có vi khuẩn Coliform, cần khử trùng bằng Clo hoặc UV'
      });
    }
    
    if (exceededParams.includes('turbidity')) {
      recommendations.push({
        priority: 'medium',
        action: 'Lọc nước',
        description: 'Nước đục, cần lọc qua hệ thống lọc cát hoặc màng lọc'
      });
    }
    
    if (exceededParams.includes('cod') || exceededParams.includes('bod')) {
      recommendations.push({
        priority: 'high',
        action: 'Xử lý chất hữu cơ',
        description: 'Nước có nhiều chất hữu cơ, cần xử lý sinh học hoặc hóa học'
      });
    }
    
    if (exceededParams.includes('asen') || exceededParams.includes('lead')) {
      recommendations.push({
        priority: 'urgent',
        action: 'Xử lý kim loại nặng',
        description: 'Phát hiện kim loại nặng, KHÔNG sử dụng cho sinh hoạt'
      });
    }
    
    return recommendations;
  }
  
  /**
   * Compare quality between two measurements
   * @param {Object} current - Current measurement
   * @param {Object} previous - Previous measurement
   * @returns {Object} Comparison result
   */
  static compareQuality(current, previous) {
    const comparison = {
      trend: 'stable',
      changes: []
    };
    
    const parameters = ['ph', 'turbidity', 'cod', 'bod', 'coliform'];
    
    for (const param of parameters) {
      if (current[param] !== undefined && previous[param] !== undefined) {
        const change = ((current[param] - previous[param]) / previous[param]) * 100;
        
        if (Math.abs(change) > 10) { // Threshold 10% change
          comparison.changes.push({
            parameter: param,
            change: change.toFixed(2),
            direction: change > 0 ? 'increase' : 'decrease',
            current: current[param],
            previous: previous[param]
          });
        }
      }
    }
    
    // Determine overall trend
    if (current.overall_rating === 'danger' && previous.overall_rating !== 'danger') {
      comparison.trend = 'deteriorating';
    } else if (current.overall_rating === 'safe' && previous.overall_rating !== 'safe') {
      comparison.trend = 'improving';
    }
    
    return comparison;
  }
}

module.exports = QualityEvaluationService;