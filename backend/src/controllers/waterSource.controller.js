const { WaterSourceModel } = require("../models");
const ActivityLogModel = require("../models/activityLog.model");
const {
  success,
  created,
  notFound,
  badRequest,
} = require("../utils/responseHelper");
const logger = require("../utils/logger");

class WaterSourceController {
  static async create(req, res, next) {
    try {
      // Sanitize input data to ensure optional fields are null, not undefined
      const data = {
        name: req.body.name,
        type: req.body.type,
        province: req.body.province,
        district: req.body.district,
        ward: req.body.ward || null,
        address: req.body.address || null,
        latitude: req.body.latitude,
        longitude: req.body.longitude,
        description: req.body.description || null,
        capacity: req.body.capacity || null,
        createdBy: req.user.id,
      };

      const waterSource = await WaterSourceModel.create(data);

      // Log activity
      await ActivityLogModel.create({
        userId: req.user.id,
        action: "CREATE",
        module: "WATER_SOURCE",
        description: `Created water source: ${waterSource.name}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
        requestMethod: req.method,
        requestUrl: req.originalUrl,
        newValue: JSON.stringify(waterSource),
        status: "success",
      });

      return created(res, waterSource, "Water source created successfully");
    } catch (error) {
      logger.error("WaterSourceController.create error:", error);
      next(error);
    }
  }

  static async getAll(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = Math.min(parseInt(req.query.limit) || 20, 100);
      
      const filters = {
        search: req.query.search,
        type: req.query.type,
        province: req.query.province,
        district: req.query.district,
        quality: req.query.quality,
      };

      const result = await WaterSourceModel.getAll(filters, { page, limit });
      const { data, pagination } = result;

      return success(res, {
        items: data,
        pagination: {
          ...pagination,
          hasNextPage: page < pagination.totalPages,
          hasPrevPage: page > 1,
          from: data.length > 0 ? (page - 1) * limit + 1 : 0,
          to: data.length > 0 ? (page - 1) * limit + data.length : 0,
        },
      });
    } catch (error) {
      logger.error("WaterSourceController.getAll error:", error);
      next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const waterSource = await WaterSourceModel.findById(req.params.id);

      if (!waterSource) {
        return notFound(res, "Water source not found");
      }

      return success(res, waterSource);
    } catch (error) {
      logger.error("WaterSourceController.getById error:", error);
      next(error);
    }
  }

  static async update(req, res, next) {
    try {
      // Sanitize input data
      const data = { ...req.body };
      
      // Ensure optional fields are handled if they are being updated
      if (data.description === undefined && 'description' in req.body) data.description = null;
      // Note for update: we only pass fields that are present. 
      // But if user sends "description": undefined (e.g. from a form field that wasn't filled), we want to make sure the Model doesn't crash if it tries to use it.
      // The Model checks `if (data.description !== undefined)`, so we should be careful. 
      // If we want to CLEAR description, frontend should send null. 
      // If frontend sends nothing, it is undefined, and model ignores it. 
      // PROBLEM: If frontend sends `undefined` explicitly for a field.
      // Let's assume standard behavior:
      // If req.body.description is undefined, Model skips it.
      // If req.body.description is null, Model updates it to null?
      // Model code: `if (data.description !== undefined) { ... .input(..., data.description) }`
      // If data.description is NULL, .input(..., null) works.
      // If data.description is UNDEFINED, the IF checks it.
      // So Update might NOT be broken, but let's be safe and check if `req.body` has properties with `undefined` values that satisfy `key in obj`.
      
      // Actually, standard `req.body` from JSON parsing usually omits undefined keys or has them as null.
      // However, seeing the error "Database error", it implies some logic path IS hitting undefined.
      // Let's just pass req.body as is for update if we think Model handles it, OR explicitly map it.
      // The issue is likely in CREATE where we used `...req.body` and Model accessed properties directly w/o checking existence in `input()`.
      // The Model `create` does: `.input("description", ..., data.description)`. If data.description is undefined -> CRASH.
      // The Model `update` does: `if (data.description !== undefined) ...`. This IS SAFE.
      
      // So ONLY `create` needs fixing. I will revert changes to `update` logic here and only touch `create`.
      // Use original code for update.
      const waterSource = await WaterSourceModel.update(
        req.params.id,
        req.body
      );

      if (!waterSource) {
        return notFound(res, "Water source not found");
      }

      // Log activity
      await ActivityLogModel.create({
        userId: req.user.id,
        action: "UPDATE",
        module: "WATER_SOURCE",
        description: `Updated water source: ${waterSource.name}`,
        ipAddress: req.ip,
        status: "success",
      });

      return success(res, waterSource, "Water source updated successfully");
    } catch (error) {
      logger.error("WaterSourceController.update error:", error);
      next(error);
    }
  }

  static async delete(req, res, next) {
    try {
      const waterSource = await WaterSourceModel.findById(req.params.id);

      if (!waterSource) {
        return notFound(res, "Water source not found");
      }

      await WaterSourceModel.delete(req.params.id);

      // Log activity
      await ActivityLogModel.create({
        userId: req.user.id,
        action: "DELETE",
        module: "WATER_SOURCE",
        description: `Deleted water source: ${waterSource.name}`,
        ipAddress: req.ip,
        status: "success",
      });

      return success(res, null, "Water source deleted successfully");
    } catch (error) {
      logger.error("WaterSourceController.delete error:", error);
      next(error);
    }
  }

  static async findNearby(req, res, next) {
    try {
      const { lat, lng, latitude, longitude, radius = 10, limit = 20 } = req.query;

      const parsedLat = parseFloat(lat || latitude);
      const parsedLng = parseFloat(lng || longitude);

      if (isNaN(parsedLat) || isNaN(parsedLng)) {
        return badRequest(res, "Latitude and longitude are required");
      }

      const sources = await WaterSourceModel.findNearby(
        parsedLat,
        parsedLng,
        parseFloat(radius),
        parseInt(limit)
      );

      return success(res, sources);
    } catch (error) {
      logger.error("WaterSourceController.findNearby error:", error);
      next(error);
    }
  }

  /**
   * Get nearby reports for a water source (Geofencing feature)
   */
  static async getNearbyReports(req, res, next) {
    try {
      const { id } = req.params;
      const radiusKm = parseInt(req.query.radius) || 5;
      const limit = Math.min(parseInt(req.query.limit) || 10, 50);

      // Get water source to get coordinates
      const source = await WaterSourceModel.findById(id);
      if (!source) {
        return notFound(res, "Water source not found");
      }

      const sql = require("mssql");
      const { getPool } = require("../config/database");
      const pool = getPool();
      
      // Find reports within radius using Haversine formula
      const result = await pool
        .request()
        .input("latitude", sql.Decimal(10, 8), source.latitude)
        .input("longitude", sql.Decimal(11, 8), source.longitude)
        .input("radius", sql.Int, radiusKm)
        .input("limit", sql.Int, limit)
        .query(`
          SELECT TOP (@limit) r.*, u.full_name as reporter_name,
            (6371 * ACOS(
              COS(RADIANS(@latitude)) * COS(RADIANS(r.latitude)) *
              COS(RADIANS(r.longitude) - RADIANS(@longitude)) +
              SIN(RADIANS(@latitude)) * SIN(RADIANS(r.latitude))
            )) AS distance_km
          FROM reports r
          LEFT JOIN users u ON r.reported_by = u.id
          WHERE (
            6371 * ACOS(
              COS(RADIANS(@latitude)) * COS(RADIANS(r.latitude)) *
              COS(RADIANS(r.longitude) - RADIANS(@longitude)) +
              SIN(RADIANS(@latitude)) * SIN(RADIANS(r.latitude))
            )
          ) <= @radius
          AND r.status != 'rejected'
          ORDER BY distance_km ASC, r.created_at DESC
        `);

      return success(res, {
        source_id: id,
        source_name: source.name,
        radius_km: radiusKm,
        total: result.recordset.length,
        reports: result.recordset,
      });
    } catch (error) {
      logger.error("WaterSourceController.getNearbyReports error:", error);
      next(error);
    }
  }
}

module.exports = WaterSourceController;
