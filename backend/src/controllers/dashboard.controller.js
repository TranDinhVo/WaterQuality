const { getPool, sql } = require("../config/database");
const logger = require("../utils/logger");
const { success } = require("../utils/responseHelper");

/**
 * Get dashboard statistics for Agency
 */
const getAgencyDashboard = async (req, res, next) => {
  try {
    const pool = getPool();
    const managedArea = req.user.managed_area;

    // Total water sources
    let sourcesQuery = "SELECT COUNT(*) as total FROM water_sources";
    let sourcesParams = [];

    if (managedArea) {
      sourcesQuery += " WHERE province = @managedArea";
      sourcesParams.push({
        name: "managedArea",
        type: sql.VarChar(100),
        value: managedArea,
      });
    }

    let sourcesRequest = pool.request();
    sourcesParams.forEach((p) => sourcesRequest.input(p.name, p.type, p.value));
    const sourcesResult = await sourcesRequest.query(sourcesQuery);
    const totalSources = sourcesResult.recordset[0].total;

    // Quality distribution
    let qualityQuery = `
      SELECT latest_quality_rating, COUNT(*) as count
      FROM water_sources
    `;

    if (managedArea) {
      qualityQuery += " WHERE province = @managedArea";
    }

    qualityQuery += " GROUP BY latest_quality_rating";

    let qualityRequest = pool.request();
    if (managedArea) {
      qualityRequest.input("managedArea", sql.VarChar(100), managedArea);
    }
    const qualityResult = await qualityRequest.query(qualityQuery);

    const qualityDistribution = {
      safe: 0,
      warning: 0,
      danger: 0,
      unknown: 0,
    };

    qualityResult.recordset.forEach((row) => {
      if (row.latest_quality_rating) {
        qualityDistribution[row.latest_quality_rating] = row.count;
      } else {
        qualityDistribution.unknown = row.count;
      }
    });

    // Pending reports
    let reportsQuery = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN priority_level = 'urgent' THEN 1 ELSE 0 END) as urgent
      FROM reports
      WHERE status IN ('new', 'processing')
    `;

    if (managedArea) {
      reportsQuery += " AND province = @managedArea";
    }

    let reportsRequest = pool.request();
    if (managedArea) {
      reportsRequest.input("managedArea", sql.VarChar(100), managedArea);
    }
    const reportsResult = await reportsRequest.query(reportsQuery);

    const pendingReports = reportsResult.recordset[0].total;
    const urgentReports = reportsResult.recordset[0].urgent;

    // Recent activities (last 24 hours)
    const activitiesQuery = `
      SELECT COUNT(*) as count
      FROM activity_logs
      WHERE created_at >= DATEADD(hour, -24, GETDATE())
    `;
    const activitiesResult = await pool.request().query(activitiesQuery);
    const recentActivities = activitiesResult.recordset[0].count;

    // Recent reports (last 7 days)
    let recentReportsQuery = `
      SELECT 
        r.id, r.code, r.description, r.priority_level,
        r.status, r.reported_at,
        u.full_name as reporter_name
      FROM reports r
      INNER JOIN users u ON r.reported_by = u.id
      WHERE r.reported_at >= DATEADD(day, -7, GETDATE())
    `;

    if (managedArea) {
      recentReportsQuery += " AND r.province = @managedArea";
    }

    recentReportsQuery += " ORDER BY r.reported_at DESC";

    let recentReportsRequest = pool.request();
    if (managedArea) {
      recentReportsRequest.input("managedArea", sql.VarChar(100), managedArea);
    }
    const recentReportsResult = await recentReportsRequest.query(
      recentReportsQuery
    );

    const dashboardData = {
      overview: {
        totalSources,
        qualityDistribution,
        pendingReports,
        urgentReports,
        recentActivities,
      },
      recentReports: recentReportsResult.recordset,
    };

    return success(res, dashboardData);
  } catch (error) {
    logger.error("Get agency dashboard error:", error);
    next(error);
  }
};

/**
 * Get dashboard statistics for Admin
 */
const getAdminDashboard = async (req, res, next) => {
  try {
    const pool = getPool();

    // Total users by role
    const usersResult = await pool.request().query(`
      SELECT 
        r.name as role,
        COUNT(*) as count
      FROM users u
      INNER JOIN roles r ON u.role_id = r.id
      GROUP BY r.name
    `);

    const usersByRole = {};
    usersResult.recordset.forEach((row) => {
      usersByRole[row.role] = row.count;
    });

    // Total water sources
    const sourcesResult = await pool
      .request()
      .query("SELECT COUNT(*) as total FROM water_sources");
    const totalSources = sourcesResult.recordset[0].total;

    // Total reports by status
    const reportsResult = await pool.request().query(`
      SELECT status, COUNT(*) as count
      FROM reports
      GROUP BY status
    `);

    const reportsByStatus = {};
    reportsResult.recordset.forEach((row) => {
      reportsByStatus[row.status] = row.count;
    });

    // System activities (last 30 days)
    const activitiesResult = await pool.request().query(`
      SELECT 
        module,
        action,
        COUNT(*) as count
      FROM activity_logs
      WHERE created_at >= DATEADD(day, -30, GETDATE())
      GROUP BY module, action
      ORDER BY count DESC
    `);

    const dashboardData = {
      overview: {
        usersByRole,
        totalSources,
        reportsByStatus,
      },
      recentActivities: activitiesResult.recordset,
    };

    return success(res, dashboardData);
  } catch (error) {
    logger.error("Get admin dashboard error:", error);
    next(error);
  }
};

module.exports = {
  getAgencyDashboard,
  getAdminDashboard,
};
