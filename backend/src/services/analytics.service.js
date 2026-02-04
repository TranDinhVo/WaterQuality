const { getPool, sql } = require("../config/database");
const logger = require("../utils/logger");

class AnalyticsService {
  static async getDashboardData(userId, userRole) {
    try {
      const pool = await getPool();  // ✅ FIX: Add await

      // Build query based on role
      let whereClause = "";
      const request = pool.request();

      if (userRole === "agency") {
        // Agency can only see their managed area
        const user = await pool
          .request()
          .input("userId", sql.VarChar(36), userId)  // ✅ FIX
          .query("SELECT managed_area FROM users WHERE id = @userId");

        if (user.recordset[0]?.managed_area) {
          whereClause = "WHERE ws.province = @managedArea";
          request.input(
            "managedArea",
            sql.NVarChar(255),
            user.recordset[0].managed_area
          );
        }
      }

      // Get overview stats
      const stats = await request.query(`
        SELECT
          (SELECT COUNT(*) FROM water_sources ws ${whereClause}) as totalSources,
          (SELECT COUNT(*) FROM reports r ${whereClause.replace(
            "ws.",
            "r."
          )}) as totalReports,
          (SELECT COUNT(*) FROM reports r WHERE r.status IN ('new', 'processing') ${whereClause.replace(
            "ws.",
            "r."
          )}) as pendingReports,
          (SELECT COUNT(*) FROM reports r WHERE r.priority_level = 'urgent' ${whereClause.replace(
            "ws.",
            "r."
          )}) as urgentReports
      `);

      // Get quality distribution
      const qualityDist = await pool.request().query(`
        SELECT 
          SUM(CASE WHEN ws.latest_quality_rating = 'safe' THEN 1 ELSE 0 END) as safe,
          SUM(CASE WHEN ws.latest_quality_rating = 'warning' THEN 1 ELSE 0 END) as warning,
          SUM(CASE WHEN ws.latest_quality_rating = 'danger' THEN 1 ELSE 0 END) as danger
        FROM water_sources ws
        ${whereClause}
      `);

      // Get recent reports
      const recentReports = await pool.request().query(`
          SELECT TOP 5 * FROM reports r
          ${whereClause.replace("ws.", "r.")}
          ORDER BY r.created_at DESC
        `);

      // Get top polluted sources
      const topPolluted = await pool.request().query(`
          SELECT TOP 10 
            ws.id, ws.name, ws.province, ws.district,
            ws.latest_quality_rating,
            COUNT(wq.id) as violationCount,
            AVG(wq.cod) as avgCod,
            AVG(wq.bod) as avgBod
          FROM water_sources ws
          LEFT JOIN water_quality wq ON ws.id = wq.water_source_id
          WHERE wq.overall_rating = 'danger'
            AND wq.measured_at >= DATEADD(day, -30, GETDATE())
          ${whereClause}
          GROUP BY ws.id, ws.name, ws.province, ws.district, ws.latest_quality_rating
          ORDER BY violationCount DESC
        `);  // ✅ FIXED: 'rating' → 'overall_rating'

      return {
        overview: {
          ...stats.recordset[0],
          qualityDistribution: qualityDist.recordset[0],
        },
        recentReports: recentReports.recordset,
        topPollutedSources: topPolluted.recordset,
      };
    } catch (error) {
      logger.error("AnalyticsService.getDashboardData error:", error);
      throw error;
    }
  }

  static async getAnalytics(period = "6months", province = null) {
    try {
      const pool = await getPool();  // ✅ FIX: Add await
      const request = pool.request();

      // Determine date range
      let days = 180;
      switch (period) {
        case "today":
          days = 1;
          break;
        case "week":
          days = 7;
          break;
        case "month":
          days = 30;
          break;
        case "3months":
          days = 90;
          break;
        case "year":
          days = 365;
          break;
      }

      request.input("days", sql.Int, days);

      let provinceFilter = "";
      if (province) {
        provinceFilter = "AND ws.province = @province";
        request.input("province", sql.NVarChar(100), province);
      }

      // Get trend data
      const trendData = await request.query(`
        SELECT 
          FORMAT(wq.measured_at, 'yyyy-MM') as month,
          AVG(wq.ph) as avgPh,
          AVG(wq.cod) as avgCod,
          AVG(wq.bod) as avgBod,
          SUM(CASE WHEN wq.overall_rating = 'safe' THEN 1 ELSE 0 END) as safeCount,
          SUM(CASE WHEN wq.overall_rating = 'warning' THEN 1 ELSE 0 END) as warningCount,
          SUM(CASE WHEN wq.overall_rating = 'danger' THEN 1 ELSE 0 END) as dangerCount
        FROM water_quality wq
        JOIN water_sources ws ON wq.water_source_id = ws.id
        WHERE wq.measured_at >= DATEADD(day, -@days, GETDATE())
          ${provinceFilter}
        GROUP BY FORMAT(wq.measured_at, 'yyyy-MM')
        ORDER BY month
      `);  // ✅ FIXED: 'rating' → 'overall_rating'

      // Get reports stats
      // ✅ FIXED: removed 'resolved_at' column that doesn't exist
      const reportsStats = await request.query(`
        SELECT
          COUNT(*) as totalReports,
          AVG(DATEDIFF(hour, r.created_at, ISNULL(r.completed_at, GETDATE()))) as avgResponseTime,
          SUM(CASE WHEN r.status = 'new' THEN 1 ELSE 0 END) as newCount,
          SUM(CASE WHEN r.status = 'processing' THEN 1 ELSE 0 END) as processingCount,
          SUM(CASE WHEN r.status = 'checked' THEN 1 ELSE 0 END) as checkedCount,
          SUM(CASE WHEN r.status = 'completed' THEN 1 ELSE 0 END) as completedCount,
          SUM(CASE WHEN r.priority_level = 'urgent' THEN 1 ELSE 0 END) as urgentCount,
          SUM(CASE WHEN r.priority_level = 'high' THEN 1 ELSE 0 END) as highCount,
          SUM(CASE WHEN r.priority_level = 'medium' THEN 1 ELSE 0 END) as mediumCount,
          SUM(CASE WHEN r.priority_level = 'low' THEN 1 ELSE 0 END) as lowCount
        FROM reports r
        WHERE r.created_at >= DATEADD(day, -@days, GETDATE())
          ${provinceFilter.replace("ws.", "r.")}
      `);

      // Get top polluted sources
      const topPolluted = await request.query(`
        SELECT TOP 10
          ws.id, ws.name, ws.province, ws.district,
          ws.latest_quality_rating as latestRating,
          COUNT(wq.id) as violationCount,
          AVG(wq.cod) as avgCod,
          AVG(wq.bod) as avgBod
        FROM water_sources ws
        LEFT JOIN water_quality wq ON ws.id = wq.water_source_id
        WHERE wq.overall_rating = 'danger'
          AND wq.measured_at >= DATEADD(day, -@days, GETDATE())
          ${provinceFilter}
        GROUP BY ws.id, ws.name, ws.province, ws.district, ws.latest_quality_rating
        ORDER BY violationCount DESC
      `);  // ✅ FIXED: 'rating' → 'overall_rating'

      // Generate AI insights
      const insights = this.generateInsights(
        trendData.recordset,
        reportsStats.recordset[0]
      );

      return {
        trendData: trendData.recordset,
        reportsStats: {
          totalReports: reportsStats.recordset[0].totalReports,
          avgResponseTime: Math.round(
            reportsStats.recordset[0].avgResponseTime || 0
          ),
          byStatus: {
            new: reportsStats.recordset[0].newCount,
            processing: reportsStats.recordset[0].processingCount,
            checked: reportsStats.recordset[0].checkedCount,
            completed: reportsStats.recordset[0].completedCount,
          },
          byPriority: {
            urgent: reportsStats.recordset[0].urgentCount,
            high: reportsStats.recordset[0].highCount,
            medium: reportsStats.recordset[0].mediumCount,
            low: reportsStats.recordset[0].lowCount,
          },
        },
        topPollutedSources: topPolluted.recordset,
        insights,
      };
    } catch (error) {
      logger.error("AnalyticsService.getAnalytics error:", error);
      throw error;
    }
  }

  static generateInsights(trendData, reportsStats) {
    const insights = [];

    // Analyze trends
    if (trendData.length >= 2) {
      const latest = trendData[trendData.length - 1];
      const previous = trendData[trendData.length - 2];

      if (latest.safeCount > previous.safeCount) {
        insights.push({
          type: "positive",
          title: "Xu hướng tích cực",
          description: `Số nguồn nước an toàn tăng ${(
            (latest.safeCount / previous.safeCount - 1) *
            100
          ).toFixed(1)}% so với tháng trước`,
        });
      }

      if (latest.dangerCount > previous.dangerCount) {
        insights.push({
          type: "alert",
          title: "Cảnh báo ô nhiễm",
          description: `Số nguồn nước nguy hiểm tăng ${(
            (latest.dangerCount / previous.dangerCount - 1) *
            100
          ).toFixed(1)}% so với tháng trước`,
        });
      }
    }

    // Reports analysis
    if (reportsStats.urgentCount > 5) {
      insights.push({
        type: "alert",
        title: "Nhiều báo cáo khẩn cấp",
        description: `Có ${reportsStats.urgentCount} báo cáo khẩn cấp cần xử lý ưu tiên`,
      });
    }

    if (reportsStats.avgResponseTime < 24) {
      insights.push({
        type: "positive",
        title: "Thời gian phản hồi tốt",
        description: `Thời gian xử lý trung bình chỉ ${reportsStats.avgResponseTime} giờ`,
      });
    }

    return insights;
  }
}

module.exports = AnalyticsService;