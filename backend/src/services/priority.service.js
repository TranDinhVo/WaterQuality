const { getPool, sql } = require("../config/database");
const { URGENT_KEYWORDS } = require("../config/constants");
const logger = require("../utils/logger");

class PriorityService {
  /**
   * Calculate AI Priority Score for a report
   * ✅ FIXED: Scores now match stored procedure (30 + 40 + 30 = 100)
   */
  static async calculatePriority(reportData) {
    try {
      const scores = {
        keywordScore: this.calculateKeywordScore(reportData.description),
        nearbyReportsScore: await this.calculateNearbyScore(
          reportData.latitude,
          reportData.longitude
        ),
        historyScore: await this.calculateHistoryScore(
          reportData.province,
          reportData.district
        ),
      };

      const totalScore = Math.min(
        scores.keywordScore + scores.nearbyReportsScore + scores.historyScore,
        100
      );

      const priorityLevel = this.determinePriorityLevel(totalScore);

      return {
        priorityLevel,
        priorityScore: totalScore,
        keywordScore: scores.keywordScore,
        nearbyReportsScore: scores.nearbyReportsScore,
        historyScore: scores.historyScore,
        aiScoreBreakdown: scores,
      };
    } catch (error) {
      logger.error("PriorityService.calculatePriority error:", error);
      throw error;
    }
  }

  /**
   * Calculate keyword score
   * ✅ FIXED: max 30 points (was 35)
   */
  static calculateKeywordScore(description) {
    if (!description) return 0;

    let score = 0;
    const desc = description.toLowerCase();

    for (const [keyword, points] of Object.entries(URGENT_KEYWORDS)) {
      if (desc.includes(keyword)) {
        score += points;
      }
    }

    return Math.min(score, 30);  // ✅ FIXED: 35 → 30
  }

  /**
   * Calculate nearby reports score
   * ✅ FIXED: max 40 points (was 35)
   */
  static async calculateNearbyScore(
    latitude,
    longitude,
    radiusKm = 5,
    days = 7
  ) {
    try {
      const pool = await getPool();  // ✅ FIX: Add await
      const result = await pool
        .request()
        .input("latitude", sql.Decimal(10, 8), latitude)
        .input("longitude", sql.Decimal(11, 8), longitude)
        .input("radius", sql.Int, radiusKm)
        .input("days", sql.Int, days).query(`
          SELECT COUNT(*) as count
          FROM reports
          WHERE created_at >= DATEADD(day, -@days, GETDATE())
            AND (
              6371 * ACOS(
                COS(RADIANS(@latitude)) * 
                COS(RADIANS(latitude)) * 
                COS(RADIANS(longitude) - RADIANS(@longitude)) + 
                SIN(RADIANS(@latitude)) * 
                SIN(RADIANS(latitude))
              )
            ) <= @radius
        `);

      const nearbyCount = result.recordset[0].count;

      // ✅ FIXED: 35 → 40, 25 → 30, 15 → 20
      if (nearbyCount >= 5) return 40;
      if (nearbyCount >= 3) return 30;
      if (nearbyCount >= 1) return 20;
      return 0;
    } catch (error) {
      logger.error("PriorityService.calculateNearbyScore error:", error);
      return 0;
    }
  }

  /**
   * Calculate history score (max 30 points)
   * ✅ FIXED: Column name 'rating' → 'overall_rating'
   */
  static async calculateHistoryScore(province, district) {
    try {
      const pool = await getPool();  // ✅ FIX: Add await
      const result = await pool
        .request()
        .input("province", sql.NVarChar(100), province)
        .input("district", sql.NVarChar(100), district).query(`
          SELECT COUNT(*) as count
          FROM water_quality wq
          JOIN water_sources ws ON wq.water_source_id = ws.id
          WHERE wq.overall_rating = 'danger'
            AND ws.province = @province
            AND ws.district = @district
            AND wq.measured_at >= DATEADD(day, -30, GETDATE())
        `);  // ✅ FIXED: 'rating' → 'overall_rating'

      const violationCount = result.recordset[0].count;

      if (violationCount >= 10) return 30;
      if (violationCount >= 5) return 20;
      if (violationCount >= 2) return 10;
      return 0;
    } catch (error) {
      logger.error("PriorityService.calculateHistoryScore error:", error);
      return 0;
    }
  }

  /**
   * Determine priority level based on total score
   */
  static determinePriorityLevel(score) {
    if (score >= 70) return "urgent";
    if (score >= 50) return "high";
    if (score >= 30) return "medium";
    return "low";
  }

  /**
   * Recalculate priority for existing report
   * ✅ FIXED: UniqueIdentifier → VarChar(36)
   */
  static async recalculatePriority(reportId) {
    try {
      const pool = await getPool();  // ✅ FIX: Add await

      // Get report details
      const reportResult = await pool
        .request()
        .input("id", sql.VarChar(36), reportId)  // ✅ FIXED
        .query("SELECT * FROM reports WHERE id = @id");

      if (reportResult.recordset.length === 0) {
        throw new Error("Report not found");
      }

      const report = reportResult.recordset[0];

      // Calculate new priority
      const priorityData = await this.calculatePriority({
        description: report.description,
        latitude: report.latitude,
        longitude: report.longitude,
        province: report.province,
        district: report.district,
      });

      // Update report
      await pool
        .request()
        .input("id", sql.VarChar(36), reportId)  // ✅ FIXED
        .input("priorityLevel", sql.NVarChar(20), priorityData.priorityLevel)
        .input("priorityScore", sql.Int, priorityData.priorityScore)
        .input("keywordScore", sql.Int, priorityData.keywordScore)
        .input("nearbyReportsScore", sql.Int, priorityData.nearbyReportsScore)
        .input("historyScore", sql.Int, priorityData.historyScore).query(`
          UPDATE reports 
          SET priority_level = @priorityLevel,
              priority_score = @priorityScore,
              keyword_score = @keywordScore,
              nearby_reports_score = @nearbyReportsScore,
              history_score = @historyScore,
              updated_at = GETDATE()
          WHERE id = @id
        `);

      return priorityData;
    } catch (error) {
      logger.error("PriorityService.recalculatePriority error:", error);
      throw error;
    }
  }
}

module.exports = PriorityService;