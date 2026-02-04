const { getPool, sql } = require("../config/database");
const logger = require("../utils/logger");
const { success, badRequest } = require("../utils/responseHelper");
const { getDateRange } = require("../utils/dateHelper");

/**
 * Get analytics data
 */
const getAnalytics = async (req, res, next) => {
  try {
    const { period = "6months", province } = req.query;
    const { startDate, endDate } = getDateRange(period);

    const pool = getPool();

    // Trend data (quality over time)
    let trendQuery = `
      SELECT 
        FORMAT(measured_at, 'yyyy-MM') as month,
        AVG(CAST(ph as FLOAT)) as avg_ph,
        AVG(CAST(cod as FLOAT)) as avg_cod,
        AVG(CAST(bod as FLOAT)) as avg_bod,
        AVG(CAST(turbidity as FLOAT)) as avg_turbidity,
        COUNT(*) as measurement_count,
        SUM(CASE WHEN overall_rating = 'safe' THEN 1 ELSE 0 END) as safe_count,
        SUM(CASE WHEN overall_rating = 'warning' THEN 1 ELSE 0 END) as warning_count,
        SUM(CASE WHEN overall_rating = 'danger' THEN 1 ELSE 0 END) as danger_count
      FROM water_quality wq
    `;

    if (province) {
      trendQuery += `
        INNER JOIN water_sources ws ON wq.water_source_id = ws.id
        WHERE ws.province = @province AND wq.measured_at BETWEEN @startDate AND @endDate
      `;
    } else {
      trendQuery += " WHERE measured_at BETWEEN @startDate AND @endDate";
    }

    trendQuery += " GROUP BY FORMAT(measured_at, 'yyyy-MM') ORDER BY month";

    let trendRequest = pool
      .request()
      .input("startDate", sql.DateTime, new Date(startDate))
      .input("endDate", sql.DateTime, new Date(endDate));

    if (province) {
      trendRequest.input("province", sql.VarChar(100), province);
    }

    const trendResult = await trendRequest.query(trendQuery);

    // Quality distribution by area
    let areaQuery = `
      SELECT 
        ws.province,
        ws.district,
        COUNT(DISTINCT ws.id) as total_sources,
        AVG(CAST(wq.ph as FLOAT)) as avg_ph,
        AVG(CAST(wq.cod as FLOAT)) as avg_cod,
        SUM(CASE WHEN wq.overall_rating = 'safe' THEN 1 ELSE 0 END) as safe_count,
        SUM(CASE WHEN wq.overall_rating = 'warning' THEN 1 ELSE 0 END) as warning_count,
        SUM(CASE WHEN wq.overall_rating = 'danger' THEN 1 ELSE 0 END) as danger_count
      FROM water_sources ws
      INNER JOIN water_quality wq ON ws.id = wq.water_source_id
      WHERE wq.measured_at >= DATEADD(month, -1, GETDATE())
    `;

    if (province) {
      areaQuery += " AND ws.province = @province";
    }

    areaQuery +=
      " GROUP BY ws.province, ws.district ORDER BY ws.province, ws.district";

    let areaRequest = pool.request();
    if (province) {
      areaRequest.input("province", sql.VarChar(100), province);
    }

    const areaResult = await areaRequest.query(areaQuery);

    // Top polluted sources
    let pollutedQuery = `
      SELECT TOP 10
        ws.id,
        ws.name,
        ws.type,
        ws.province,
        ws.district,
        COUNT(*) as violation_count,
        AVG(CAST(wq.cod as FLOAT)) as avg_cod,
        AVG(CAST(wq.bod as FLOAT)) as avg_bod,
        MAX(wq.measured_at) as last_measured
      FROM water_sources ws
      INNER JOIN water_quality wq ON ws.id = wq.water_source_id
      WHERE wq.overall_rating IN ('warning', 'danger')
        AND wq.measured_at >= DATEADD(month, -3, GETDATE())
    `;

    if (province) {
      pollutedQuery += " AND ws.province = @province";
    }

    pollutedQuery +=
      " GROUP BY ws.id, ws.name, ws.type, ws.province, ws.district ORDER BY violation_count DESC";

    let pollutedRequest = pool.request();
    if (province) {
      pollutedRequest.input("province", sql.VarChar(100), province);
    }

    const pollutedResult = await pollutedRequest.query(pollutedQuery);

    // Reports statistics
    let reportsQuery = `
      SELECT 
        priority_level,
        status,
        COUNT(*) as count
      FROM reports
      WHERE reported_at >= @startDate
    `;

    if (province) {
      reportsQuery += " AND province = @province";
    }

    reportsQuery += " GROUP BY priority_level, status";

    let reportsRequest = pool
      .request()
      .input("startDate", sql.DateTime, new Date(startDate));

    if (province) {
      reportsRequest.input("province", sql.VarChar(100), province);
    }

    const reportsResult = await reportsRequest.query(reportsQuery);

    const analyticsData = {
      period,
      dateRange: { startDate, endDate },
      trendData: trendResult.recordset,
      qualityByArea: areaResult.recordset,
      topPollutedSources: pollutedResult.recordset,
      reportsStatistics: reportsResult.recordset,
      insights: generateInsights(
        trendResult.recordset,
        pollutedResult.recordset
      ),
    };

    return success(res, analyticsData);
  } catch (error) {
    logger.error("Get analytics error:", error);
    next(error);
  }
};

/**
 * Generate AI insights from data
 */
const generateInsights = (trendData, pollutedSources) => {
  const insights = [];

  if (trendData.length >= 2) {
    const latest = trendData[trendData.length - 1];
    const previous = trendData[trendData.length - 2];

    // Check if quality is improving or degrading
    if (latest.safe_count > previous.safe_count) {
      insights.push({
        type: "positive",
        title: "Chất lượng nước đang cải thiện",
        description: `Số nguồn nước đạt chuẩn tăng ${(
          ((latest.safe_count - previous.safe_count) / previous.safe_count) *
          100
        ).toFixed(1)}% so với tháng trước`,
      });
    } else if (latest.danger_count > previous.danger_count) {
      insights.push({
        type: "warning",
        title: "Gia tăng nguồn nước ô nhiễm nghiêm trọng",
        description: `Số nguồn nước ô nhiễm nghiêm trọng tăng ${
          latest.danger_count - previous.danger_count
        } nguồn so với tháng trước`,
      });
    }
  }

  if (pollutedSources.length > 0) {
    const topPolluted = pollutedSources[0];
    insights.push({
      type: "alert",
      title: "Nguồn nước cần ưu tiên xử lý",
      description: `${topPolluted.name} (${topPolluted.district}) có ${topPolluted.violation_count} lần vượt ngưỡng trong 3 tháng qua`,
    });
  }

  return insights;
};

/**
 * Get dashboard data (for frontend)
 */
const getDashboard = async (req, res, next) => {
  try {
    const pool = getPool();

    // Get total sources
    const sourcesResult = await pool.request().query(`
      SELECT COUNT(*) as total FROM water_sources
    `);
    const totalSources = sourcesResult.recordset[0].total;

    // Get quality distribution
    const qualityResult = await pool.request().query(`
      SELECT 
        COALESCE(latest_quality_rating, 'unknown') as rating,
        COUNT(*) as count
      FROM water_sources
      GROUP BY latest_quality_rating
    `);
    
    const qualityByRating = { safe: 0, warning: 0, danger: 0 };
    qualityResult.recordset.forEach(row => {
      if (row.rating && qualityByRating.hasOwnProperty(row.rating)) {
        qualityByRating[row.rating] = row.count;
      }
    });

    // Get total reports
    const reportsCountResult = await pool.request().query(`
      SELECT COUNT(*) as total FROM reports
    `);
    const totalReports = reportsCountResult.recordset[0].total;

    // Get active alerts count
    const alertsResult = await pool.request().query(`
      SELECT COUNT(*) as total FROM alerts WHERE status = 'active'
    `);
    const activeAlerts = alertsResult.recordset[0].total;

    // Get recent reports
    const recentReportsResult = await pool.request().query(`
      SELECT TOP 10 
        r.id, r.code, r.description, r.priority_level, r.status, r.reported_at,
        u.full_name as reporter_name
      FROM reports r
      LEFT JOIN users u ON r.reported_by = u.id
      ORDER BY r.reported_at DESC
    `);

    // Get recent alerts
    const recentAlertsResult = await pool.request().query(`
      SELECT TOP 5
        a.id, a.alert_type as title, a.severity, a.status, a.created_at,
        ws.name as water_source_name
      FROM alerts a
      LEFT JOIN water_sources ws ON a.water_source_id = ws.id
      ORDER BY a.created_at DESC
    `);

    // Get quality trend (last 6 months)
    const trendResult = await pool.request().query(`
      SELECT 
        FORMAT(measured_at, 'yyyy-MM') as month,
        SUM(CASE WHEN overall_rating = 'safe' THEN 1 ELSE 0 END) as safe,
        SUM(CASE WHEN overall_rating = 'warning' THEN 1 ELSE 0 END) as warning,
        SUM(CASE WHEN overall_rating = 'danger' THEN 1 ELSE 0 END) as danger
      FROM water_quality
      WHERE measured_at >= DATEADD(month, -6, GETDATE())
      GROUP BY FORMAT(measured_at, 'yyyy-MM')
      ORDER BY month
    `);

    const dashboardData = {
      statistics: {
        totalSources,
        totalReports,
        activeAlerts,
        qualityByRating,
      },
      recentReports: recentReportsResult.recordset,
      recentAlerts: recentAlertsResult.recordset,
      qualityTrend: trendResult.recordset,
    };

    return success(res, dashboardData);
  } catch (error) {
    logger.error("Get dashboard error:", error);
    next(error);
  }
};

/**
 * Get trends data (for analytics page)
 */
const getTrends = async (req, res, next) => {
  try {
    const { startDate, endDate, province } = req.query;
    const pool = getPool();

    // Determine date range (default to last 6 months if not provided)
    const start = startDate || new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const end = endDate || new Date().toISOString().split('T')[0];

    // Quality Trend (safe/warning/danger counts by month)
    let qualityTrendQuery = `
      SELECT 
        FORMAT(measured_at, 'yyyy-MM') as month,
        SUM(CASE WHEN overall_rating = 'safe' THEN 1 ELSE 0 END) as safe,
        SUM(CASE WHEN overall_rating = 'warning' THEN 1 ELSE 0 END) as warning,
        SUM(CASE WHEN overall_rating = 'danger' THEN 1 ELSE 0 END) as danger
      FROM water_quality
      WHERE measured_at BETWEEN @startDate AND @endDate
    `;

    if (province) {
      qualityTrendQuery += `
        AND water_source_id IN (
          SELECT id FROM water_sources WHERE province = @province
        )
      `;
    }

    qualityTrendQuery += `
      GROUP BY FORMAT(measured_at, 'yyyy-MM')
      ORDER BY month
    `;

    let qualityRequest = pool
      .request()
      .input("startDate", sql.DateTime, new Date(start))
      .input("endDate", sql.DateTime, new Date(end));

    if (province) {
      qualityRequest.input("province", sql.VarChar(100), province);
    }

    const qualityTrendResult = await qualityRequest.query(qualityTrendQuery);

    // Parameter Trend (average values by month)
    let parameterTrendQuery = `
      SELECT 
        FORMAT(measured_at, 'yyyy-MM') as month,
        AVG(CAST(ph as FLOAT)) as avgPh,
        AVG(CAST(turbidity as FLOAT)) as avgTurbidity,
        AVG(CAST(cod as FLOAT)) as avgCod,
        AVG(CAST(bod as FLOAT)) as avgBod
      FROM water_quality
      WHERE measured_at BETWEEN @startDate AND @endDate
    `;

    if (province) {
      parameterTrendQuery += `
        AND water_source_id IN (
          SELECT id FROM water_sources WHERE province = @province
        )
      `;
    }

    parameterTrendQuery += `
      GROUP BY FORMAT(measured_at, 'yyyy-MM')
      ORDER BY month
    `;

    let parameterRequest = pool
      .request()
      .input("startDate", sql.DateTime, new Date(start))
      .input("endDate", sql.DateTime, new Date(end));

    if (province) {
      parameterRequest.input("province", sql.VarChar(100), province);
    }

    const parameterTrendResult = await parameterRequest.query(parameterTrendQuery);

    // Source Types Distribution
    let sourceTypesQuery = `
      SELECT 
        type as name,
        COUNT(*) as value
      FROM water_sources
    `;

    if (province) {
      sourceTypesQuery += " WHERE province = @province";
    }

    sourceTypesQuery += " GROUP BY type";

    let sourceTypesRequest = pool.request();
    if (province) {
      sourceTypesRequest.input("province", sql.VarChar(100), province);
    }

    const sourceTypesResult = await sourceTypesRequest.query(sourceTypesQuery);

    // Priority Distribution
    let priorityQuery = `
      SELECT 
        SUM(CASE WHEN priority_level = 'urgent' THEN 1 ELSE 0 END) as urgent,
        SUM(CASE WHEN priority_level = 'high' THEN 1 ELSE 0 END) as high,
        SUM(CASE WHEN priority_level = 'medium' THEN 1 ELSE 0 END) as medium,
        SUM(CASE WHEN priority_level = 'low' THEN 1 ELSE 0 END) as low
      FROM reports
      WHERE reported_at BETWEEN @startDate AND @endDate
    `;

    if (province) {
      priorityQuery += " AND province = @province";
    }

    let priorityRequest = pool
      .request()
      .input("startDate", sql.DateTime, new Date(start))
      .input("endDate", sql.DateTime, new Date(end));

    if (province) {
      priorityRequest.input("province", sql.VarChar(100), province);
    }

    const priorityResult = await priorityRequest.query(priorityQuery);

    const trendsData = {
      qualityTrend: qualityTrendResult.recordset,
      parameterTrend: parameterTrendResult.recordset,
      sourceTypes: sourceTypesResult.recordset,
      priorityDistribution: priorityResult.recordset[0] || {
        urgent: 0,
        high: 0,
        medium: 0,
        low: 0,
      },
    };

    return success(res, trendsData);
  } catch (error) {
    logger.error("Get trends error:", error);
    next(error);
  }
};

/**
 * Export analytics to Excel/PDF
 */
const exportAnalytics = async (req, res, next) => {
  try {
    const { format = "excel" } = req.params;

    if (!["excel", "pdf"].includes(format)) {
      return badRequest(res, "Invalid format. Use excel or pdf");
    }

    // TODO: Implement Excel/PDF generation
    // For now, return data
    return success(res, { message: "Export feature coming soon" });
  } catch (error) {
    logger.error("Export analytics error:", error);
    next(error);
  }
};

module.exports = {
  getAnalytics,
  getDashboard,
  getTrends,
  exportAnalytics,
};
