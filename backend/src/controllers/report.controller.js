const { getPool, sql } = require("../config/database");
const logger = require("../utils/logger");
const {
  success,
  created,
  notFound,
  badRequest,
  forbidden,
} = require("../utils/responseHelper");
const {
  parsePagination,
  buildPaginationResponse,
} = require("../utils/helpers");
const PriorityService = require("../services/priority.service");
const EmailService = require("../services/email.service");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

/**
 * Get all reports (with filters and pagination)
 */
const getReports = async (req, res, next) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { status, priority, province, district, userId } = req.query;

    const pool = getPool();

    // Build WHERE clause based on user role
    let whereConditions = [];
    let params = [];

    // Role-based access control
    if (req.user.role === "user") {
      // Users can only see their own reports
      whereConditions.push("r.reported_by = @userId");
      params.push({
        name: "userId",
        type: sql.VarChar(36),
        value: req.user.id,
      });
    } else if (req.user.role === "agency") {
      // Agency can see reports in their managed area
      if (req.user.managed_area) {
        whereConditions.push("r.province = @managedArea");
        params.push({
          name: "managedArea",
          type: sql.VarChar(100),
          value: req.user.managed_area,
        });
      }
    }
    // Admin can see all reports (no additional filter)

    // Apply filters
    if (status) {
      whereConditions.push("r.status = @status");
      params.push({ name: "status", type: sql.VarChar(20), value: status });
    }

    if (priority) {
      whereConditions.push("r.priority_level = @priority");
      params.push({ name: "priority", type: sql.VarChar(20), value: priority });
    }

    if (province) {
      whereConditions.push("r.province = @province");
      params.push({
        name: "province",
        type: sql.VarChar(100),
        value: province,
      });
    }

    if (district) {
      whereConditions.push("r.district = @district");
      params.push({
        name: "district",
        type: sql.VarChar(100),
        value: district,
      });
    }

    if (userId) {
      whereConditions.push("r.reported_by = @reportUserId");
      params.push({
        name: "reportUserId",
        type: sql.VarChar(36),
        value: userId,
      });
    }

    // Filter by assigned user (for "My Assigned Reports" feature)
    const { assignedTo } = req.query;
    if (assignedTo) {
      whereConditions.push("r.assigned_to = @assignedToFilter");
      params.push({
        name: "assignedToFilter",
        type: sql.VarChar(36),
        value: assignedTo,
      });
    }

    const whereClause =
      whereConditions.length > 0
        ? "WHERE " + whereConditions.join(" AND ")
        : "";

    // Get total count
    let countRequest = pool.request();
    params.forEach((p) => countRequest.input(p.name, p.type, p.value));

    const countResult = await countRequest.query(`
      SELECT COUNT(*) as total FROM reports r ${whereClause}
    `);
    const total = countResult.recordset[0].total;

    // Get data
    let dataRequest = pool.request();
    params.forEach((p) => dataRequest.input(p.name, p.type, p.value));
    dataRequest.input("offset", sql.Int, offset);
    dataRequest.input("limit", sql.Int, limit);

    const result = await dataRequest.query(`
      SELECT 
        r.id, r.code, r.latitude, r.longitude,
        r.province, r.district, r.description,
        r.image_url, r.priority_level, r.priority_score,
        r.keyword_score, r.nearby_reports_score, r.history_score,
        r.status, r.reported_at, r.processed_at, r.completed_at,
        r.proof_image_url, r.resolution_params,
        u.username as reporter_username,
        u.full_name as reporter_name,
        u.email as reporter_email,
        u.phone as reporter_phone,
        a.username as assignee_username,
        a.full_name as assignee_name,
        ws.name as water_source_name
      FROM reports r
      LEFT JOIN users u ON r.reported_by = u.id
      LEFT JOIN users a ON r.assigned_to = a.id
      LEFT JOIN water_sources ws ON r.water_source_id = ws.id
      ${whereClause}
      ORDER BY 
        CASE r.priority_level
          WHEN 'urgent' THEN 1
          WHEN 'high' THEN 2
          WHEN 'medium' THEN 3
          WHEN 'low' THEN 4
        END,
        r.priority_score DESC,
        r.reported_at DESC
      OFFSET @offset ROWS
      FETCH NEXT @limit ROWS ONLY
    `);

    const response = buildPaginationResponse(
      result.recordset,
      total,
      page,
      limit
    );

    return success(
      res,
      response.data,
      "Reports retrieved successfully",
      200,
      response.pagination
    );
  } catch (error) {
    logger.error("Get reports error:", error);
    next(error);
  }
};

/**
 * Get report by ID
 */
const getReportById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const pool = getPool();
    const result = await pool.request().input("id", sql.VarChar(36), id).query(`
        SELECT 
          r.*,
          u.username as reporter_username,
          u.full_name as reporter_name,
          u.email as reporter_email,
          u.phone as reporter_phone,
          a.username as assignee_username,
          a.full_name as assignee_name,
          ws.name as water_source_name,
          ws.latitude as water_source_lat,
          ws.longitude as water_source_lng
        FROM reports r
        INNER JOIN users u ON r.reported_by = u.id
        LEFT JOIN users a ON r.assigned_to = a.id
        LEFT JOIN water_sources ws ON r.water_source_id = ws.id
        WHERE r.id = @id
      `);

    if (result.recordset.length === 0) {
      return notFound(res, "Report not found");
    }

    const report = result.recordset[0];

    // Check access permission
    if (req.user.role === "user" && report.reported_by !== req.user.id) {
      return forbidden(res, "You can only view your own reports");
    }

    // Get status history
    const historyResult = await pool
      .request()
      .input("reportId", sql.VarChar(36), id).query(`
        SELECT 
          rh.*,
          u.username as changed_by_username,
          u.full_name as changed_by_name
        FROM report_history rh
        INNER JOIN users u ON rh.changed_by = u.id
        WHERE rh.report_id = @reportId
        ORDER BY rh.changed_at DESC
      `);

    report.status_history = historyResult.recordset;

    return success(res, report);
  } catch (error) {
    logger.error("Get report by ID error:", error);
    next(error);
  }
};

/**
 * Create new report (with AI priority calculation)
 */
const createReport = async (req, res, next) => {
  try {
    const {
      waterSourceId,
      latitude,
      longitude,
      province,
      district,
      description,
    } = req.body;

    if (!latitude || !longitude || !description) {
      return badRequest(
        res,
        "Latitude, longitude, and description are required"
      );
    }

    const pool = getPool();

    // Get image URL if uploaded
    const imageUrl = req.file ? `/uploads/reports/${req.file.filename}` : null;

    // Generate unique report code (format: RPT-YYYYMMDD-XXXX)
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const reportCode = `RPT-${dateStr}-${randomSuffix}`;
    const reportId = uuidv4();

    // Insert report
    const result = await pool
      .request()
      .input("id", sql.VarChar(36), reportId)
      .input("code", sql.VarChar(50), reportCode)
      .input("reportedBy", sql.VarChar(36), req.user.id)
      .input("waterSourceId", sql.VarChar(36), waterSourceId || null)
      .input("latitude", sql.Decimal(10, 8), latitude)
      .input("longitude", sql.Decimal(11, 8), longitude)
      .input("province", sql.NVarChar(100), province)
      .input("district", sql.NVarChar(100), district)
      .input("description", sql.NVarChar(sql.MAX), description)
      .input("imageUrl", sql.VarChar(500), imageUrl).query(`
        INSERT INTO reports (
          id, code, reported_by, water_source_id,
          latitude, longitude, province, district,
          description, image_url,
          status, priority_level, priority_score
        )
        VALUES (
          @id, @code, @reportedBy, @waterSourceId,
          @latitude, @longitude, @province, @district,
          @description, @imageUrl,
          'new', 'medium', 0
        )
      `);

    // Calculate AI Priority Score
    try {
      await PriorityService.recalculatePriority(reportId);
    } catch (priorityError) {
      logger.error("Priority calculation error:", priorityError);
    }
    
    // **NEW**: Notify Admin and Agency about new report
    try {
        // Find Admins and Agencies in area (Simplified: just notify all admins for now or finding agencies is logic heavy)
        // Ideally: SELECT id FROM users WHERE role = 'admin' OR (role = 'agency' AND managed_area = @province)
        // For simplicity, we just log it or rely on a background job. Or insert alerts here.
        // Let's insert a notification for Admins
        const admins = await pool.request().query("SELECT id FROM users WHERE role_id = '00000000-0000-0000-0001-000000000003'"); // Admin role ID hardcoded from schema seed
        
        for (const admin of admins.recordset) {
             await pool.request()
              .input("userId", sql.VarChar(36), admin.id)
              .input("type", sql.VarChar(50), "new_report")
              .input("title", sql.NVarChar(255), "Báo cáo ô nhiễm mới")
              .input("message", sql.NVarChar(sql.MAX), `Báo cáo mới #${reportCode} tại ${province}`)
              .input("relatedId", sql.VarChar(36), reportId)
              .input("relatedType", sql.VarChar(50), "report")
              .query(`
                INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
                VALUES (@userId, @type, @title, @message, @relatedId, @relatedType)
              `);
        }
    } catch (notifWarn) {
        logger.warn("Failed to send new report notifications", notifWarn);
    }

    // Get the created report with priority
    const reportResult = await pool
      .request()
      .input("reportId", sql.VarChar(36), reportId).query(`
        SELECT r.*, ws.name as water_source_name
        FROM reports r
        LEFT JOIN water_sources ws ON r.water_source_id = ws.id
        WHERE r.id = @reportId
      `);

    const report = reportResult.recordset[0];

    logger.info(
      `Report created: ${report.code} by ${req.user.username} with priority ${report.priority_level}`
    );

    return created(res, report, "Report created successfully");
  } catch (error) {
    logger.error("Create report error:", error);
    next(error);
  }
};

/**
 * Update report (status, assign, etc.) with Proof Verification
 */
const updateReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, assignedTo, processingNotes, resolutionParams } = req.body;
    // resolutionParams is expected to be a JSON string or object
    const resolutionParamsStr = typeof resolutionParams === 'object' ? JSON.stringify(resolutionParams) : resolutionParams;

    // Only agency and admin can update
    if (req.user.role === "user") {
      return forbidden(res, "You do not have permission to update reports");
    }

    const pool = getPool();

    // Check if report exists and get assignment info
    const checkResult = await pool
      .request()
      .input("id", sql.VarChar(36), id)
      .query("SELECT id, status, code, reported_by, assigned_to FROM reports WHERE id = @id");

    if (checkResult.recordset.length === 0) {
      return notFound(res, "Report not found");
    }

    const report = checkResult.recordset[0];
    const oldStatus = report.status;

    // Agency can only update reports assigned to them
    if (req.user.role === "agency" && report.assigned_to !== req.user.id) {
      return forbidden(res, "Bạn chỉ có thể cập nhật báo cáo được phân công cho mình.");
    }

    // Handle Proof Image Upload (if any)
    const proofImageUrl = req.file ? `/uploads/reports/${req.file.filename}` : req.body.proofImageUrl;

    // VALIDATION FOR COMPLETION (RESOLVED)
    if (status === "completed") {
        if (!proofImageUrl) {
            return badRequest(res, "Hình ảnh minh chứng (Proof Image) là bắt buộc để hoàn tất xử lý.");
        }
        if (!resolutionParamsStr) {
            return badRequest(res, "Thông số kỹ thuật (Resolution Parameters) là bắt buộc để hoàn tất xử lý.");
        }
    }

    // Update report
    let updateFields = [];
    let params = [{ name: "id", type: sql.VarChar(36), value: id }];

    if (status) {
      updateFields.push("status = @status");
      params.push({ name: "status", type: sql.VarChar(20), value: status });

      if (status === "processing" && oldStatus === "new") {
        updateFields.push("processed_at = GETDATE()");
      }
      if (status === "completed") {
        updateFields.push("completed_at = GETDATE()");
      }
    }

    if (assignedTo) {
      updateFields.push("assigned_to = @assignedTo");
      params.push({
        name: "assignedTo",
        type: sql.VarChar(36),
        value: assignedTo,
      });
    }

    if (processingNotes) {
      updateFields.push("processing_notes = @processingNotes");
      params.push({
        name: "processingNotes",
        type: sql.NVarChar(sql.MAX),
        value: processingNotes,
      });
    }
    
    if (proofImageUrl) {
        updateFields.push("proof_image_url = @proofImageUrl");
        params.push({ name: "proofImageUrl", type: sql.VarChar(500), value: proofImageUrl });
    }

    if (resolutionParamsStr) {
        updateFields.push("resolution_params = @resolutionParams");
        params.push({ name: "resolutionParams", type: sql.NVarChar(sql.MAX), value: resolutionParamsStr });
    }

    updateFields.push("updated_at = GETDATE()");

    let updateRequest = pool.request();
    params.forEach((p) => updateRequest.input(p.name, p.type, p.value));

    await updateRequest.query(`
      UPDATE reports
      SET ${updateFields.join(", ")}
      WHERE id = @id
    `);

    // Log status change
    if (status && status !== oldStatus) {
      await pool
        .request()
        .input("reportId", sql.VarChar(36), id)
        .input("oldStatus", sql.VarChar(20), oldStatus)
        .input("newStatus", sql.VarChar(20), status)
        .input("changedBy", sql.VarChar(36), req.user.id)
        .input("notes", sql.NVarChar(sql.MAX), processingNotes).query(`
          INSERT INTO report_history (
            report_id, old_status, new_status, changed_by, notes
          )
          VALUES (
            @reportId, @oldStatus, @newStatus, @changedBy, @notes
          )
        `);

      // Create notification for reporter
      await pool
          .request()
          .input("userId", sql.VarChar(36), report.reported_by)
          .input("type", sql.VarChar(50), "report_update")
          .input("title", sql.NVarChar(255), "Cập nhật trạng thái báo cáo")
          .input(
            "message",
            sql.NVarChar(sql.MAX),
            `Báo cáo #${report.code} đã được cập nhật trạng thái: ${status}`
          )
          .input("relatedId", sql.VarChar(36), id)
          .input("relatedType", sql.VarChar(50), "report").query(`
            INSERT INTO notifications (
              user_id, type, title, message, related_id, related_type
            )
            VALUES (
              @userId, @type, @title, @message, @relatedId, @relatedType
            )
          `);

      // Send email to reporter
      const reporterResult = await pool.request()
        .input("reporterId", sql.VarChar(36), report.reported_by)
        .query("SELECT email, full_name, username FROM users WHERE id = @reporterId");
      
      if (reporterResult.recordset.length > 0) {
        const reporter = reporterResult.recordset[0];
        EmailService.sendReportUpdateEmail(reporter, report, oldStatus, status);
      }

      // Create notification for all Admins (except the one who made the change)
      const admins = await pool.request()
        .input("excludeUser", sql.VarChar(36), req.user.id)
        .query("SELECT id FROM users WHERE role = 'admin' AND id != @excludeUser");
      
      for (const admin of admins.recordset) {
        await pool.request()
          .input("userId", sql.VarChar(36), admin.id)
          .input("type", sql.VarChar(50), "report_update")
          .input("title", sql.NVarChar(255), "Báo cáo được cập nhật")
          .input("message", sql.NVarChar(sql.MAX), `Báo cáo #${report.code} đã được cập nhật: ${oldStatus} → ${status} bởi ${req.user.username}`)
          .input("relatedId", sql.VarChar(36), id)
          .input("relatedType", sql.VarChar(50), "report")
          .query(`
            INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
            VALUES (@userId, @type, @title, @message, @relatedId, @relatedType)
          `);
      }
    }

    // Assignment Notification
    if (assignedTo) {
        const assignee = await pool.request().input("id", sql.VarChar(36), assignedTo).query("SELECT username FROM users WHERE id = @id");
        if (assignee.recordset.length > 0) {
             await pool.request()
              .input("userId", sql.VarChar(36), assignedTo)
              .input("type", sql.VarChar(50), "task_assigned")
              .input("title", sql.NVarChar(255), "Nhiệm vụ mới")
              .input("message", sql.NVarChar(sql.MAX), `Bạn được phân công xử lý báo cáo #${report.code}`)
              .input("relatedId", sql.VarChar(36), id)
              .input("relatedType", sql.VarChar(50), "report")
              .query(`
                INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
                VALUES (@userId, @type, @title, @message, @relatedId, @relatedType)
              `);
        }
    }

    logger.info(`Report updated: ${id} by ${req.user.username}`);

    return success(res, null, "Report updated successfully");
  } catch (error) {
    logger.error("Update report error:", error);
    next(error);
  }
};

/**
 * Recalculate priority for a report
 */
const recalculatePriority = async (req, res, next) => {
  try {
    const { id } = req.params;

    const pool = getPool();

    // Check if report exists
    const checkResult = await pool
      .request()
      .input("id", sql.VarChar(36), id)
      .query("SELECT id FROM reports WHERE id = @id");

    if (checkResult.recordset.length === 0) {
      return notFound(res, "Report not found");
    }

    // Recalculate priority
    const priorityResult = await PriorityService.recalculatePriority(id);

    logger.info(
      `Priority recalculated for report ${id}: ${priorityResult.priorityLevel} (${priorityResult.totalScore})`
    );

    return success(res, priorityResult, "Priority recalculated successfully");
  } catch (error) {
    logger.error("Recalculate priority error:", error);
    next(error);
  }
};

/**
 * Delete report
 */
const deleteReport = async (req, res, next) => {
  try {
    const { id } = req.params;

    const pool = getPool();

    // Check if report exists
    const checkResult = await pool
      .request()
      .input("id", sql.VarChar(36), id)
      .query("SELECT id FROM reports WHERE id = @id");

    if (checkResult.recordset.length === 0) {
      return notFound(res, "Report not found");
    }

    // Delete report
    await pool
      .request()
      .input("id", sql.VarChar(36), id)
      .query("DELETE FROM reports WHERE id = @id");

    logger.info(`Report deleted: ${id} by ${req.user.username}`);

    return success(res, null, "Report deleted successfully");
  } catch (error) {
    logger.error("Delete report error:", error);
    next(error);
  }
};

/**
 * Get report processing history
 */
const getReportHistory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const pool = getPool();
    const result = await pool
      .request()
      .input("reportId", sql.VarChar(36), id)
      .query(`
        SELECT 
          h.id,
          h.old_status,
          h.new_status,
          h.notes,
          h.changed_at,
          u.full_name as changed_by_name,
          u.username as changed_by_username
        FROM report_history h
        LEFT JOIN users u ON h.changed_by = u.id
        WHERE h.report_id = @reportId
        ORDER BY h.changed_at DESC
      `);

    return success(res, result.recordset, "Report history retrieved successfully");
  } catch (error) {
    logger.error("Get report history error:", error);
    next(error);
  }
};

module.exports = {
  getReports,
  getReportById,
  createReport,
  updateReport,
  recalculatePriority,
  deleteReport,
  getReportHistory,
};
