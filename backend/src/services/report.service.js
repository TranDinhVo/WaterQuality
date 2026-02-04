const { ReportModel, WaterSourceModel } = require('../models');
const PriorityService = require('./priority.service');
const NotificationService = require('./notification.service');
const logger = require('../utils/logger');

/**
 * Report Service
 * Business logic for pollution reports
 */
class ReportService {
  /**
   * Create new report with AI priority calculation
   * @param {Object} reportData - Report data
   * @param {Object} user - User creating the report
   * @returns {Object} Created report
   */
  static async createReport(reportData, user) {
    try {
      // Validate water source if provided
      if (reportData.waterSourceId) {
        const waterSource = await WaterSourceModel.findById(reportData.waterSourceId);
        if (!waterSource) {
          throw new Error('Water source not found');
        }
      }
      
      // Calculate AI priority
      const priorityData = await PriorityService.calculatePriority({
        description: reportData.description,
        latitude: reportData.latitude,
        longitude: reportData.longitude,
        province: reportData.province,
        district: reportData.district
      });
      
      // Create report with priority scores
      const report = await ReportModel.create({
        ...reportData,
        reportedBy: user.id,
        priorityLevel: priorityData.priorityLevel,
        priorityScore: priorityData.priorityScore,
        keywordScore: priorityData.keywordScore,
        nearbyReportsScore: priorityData.nearbyReportsScore,
        historyScore: priorityData.historyScore
      });
      
      // Send notifications to agencies/admins
      await NotificationService.notifyNewReport(report);
      
      logger.info(`Report created: ${report.code} with priority ${report.priority_level}`);
      
      return {
        ...report,
        aiPriorityBreakdown: priorityData.aiScoreBreakdown
      };
    } catch (error) {
      logger.error('ReportService.createReport error:', error);
      throw error;
    }
  }
  
  /**
   * Update report status
   * @param {string} reportId - Report ID
   * @param {Object} updateData - Update data
   * @param {Object} user - User updating the report
   * @returns {Object} Updated report
   */
  static async updateReportStatus(reportId, updateData, user) {
    try {
      const report = await ReportModel.findById(reportId);
      if (!report) {
        throw new Error('Report not found');
      }
      
      const oldStatus = report.status;
      
      // Update report
      const updatedReport = await ReportModel.update(reportId, updateData);
      
      // Create history entry
      if (updateData.status && updateData.status !== oldStatus) {
        const { ReportHistoryModel } = require('../models');
        await ReportHistoryModel.create({
          reportId,
          oldStatus,
          newStatus: updateData.status,
          changedBy: user.id,
          notes: updateData.processingNotes
        });
        
        // Notify reporter
        const { NotificationModel } = require('../models');
        await NotificationModel.create({
          userId: report.reported_by,
          type: 'report_update',
          title: 'Cập nhật trạng thái báo cáo',
          message: `Báo cáo #${report.code} đã được cập nhật: ${updateData.status}`,
          relatedId: reportId,
          relatedType: 'report'
        });
      }
      
      return updatedReport;
    } catch (error) {
      logger.error('ReportService.updateReportStatus error:', error);
      throw error;
    }
  }
  
  /**
   * Get reports with filtering and pagination
   * @param {Object} filters - Filter criteria
   * @param {Object} user - Current user
   * @param {Object} pagination - Pagination params
   * @returns {Object} Reports with pagination
   */
  static async getReports(filters, user, pagination) {
    try {
      // Apply role-based filtering
      const queryFilters = { ...filters };
      
      if (user.role === 'user') {
        queryFilters.reportedBy = user.id;
      } else if (user.role === 'agency' && user.managed_area) {
        queryFilters.province = user.managed_area;
      }
      // Admin sees all reports
      
      return await ReportModel.getAll(queryFilters, pagination);
    } catch (error) {
      logger.error('ReportService.getReports error:', error);
      throw error;
    }
  }
  
  /**
   * Recalculate priority for a report
   * @param {string} reportId - Report ID
   * @returns {Object} Priority data
   */
  static async recalculatePriority(reportId) {
    try {
      const report = await ReportModel.findById(reportId);
      if (!report) {
        throw new Error('Report not found');
      }
      
      return await PriorityService.recalculatePriority(reportId);
    } catch (error) {
      logger.error('ReportService.recalculatePriority error:', error);
      throw error;
    }
  }
}

module.exports = ReportService;