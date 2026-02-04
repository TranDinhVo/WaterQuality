const { getPool, sql } = require("../config/database");
const logger = require("../utils/logger");
const { v4: uuidv4 } = require("uuid");

class WaterQualityModel {
  static async create(data) {
    try {
      const pool = await getPool();  // ✅ FIX: Add await

      const id = uuidv4();
      const result = await pool
        .request()
        .input("id", sql.VarChar(36), id)
        .input("waterSourceId", sql.VarChar(36), data.waterSourceId)
        .input("measuredAt", sql.DateTime, data.measuredAt)
        .input("measuredBy", sql.VarChar(36), data.measuredBy)
        .input("ph", sql.Decimal(4, 2), data.ph)
        .input("turbidity", sql.Decimal(8, 2), data.turbidity)
        .input("cod", sql.Decimal(8, 2), data.cod)
        .input("bod", sql.Decimal(8, 2), data.bod)
        .input("coliform", sql.Int, data.coliform)
        .input("asen", sql.Decimal(8, 4), data.asen)
        .input("lead", sql.Decimal(8, 4), data.lead)
        .input("dissolvedOxygen", sql.Decimal(8, 2), data.dissolvedOxygen)
        .input("temperature", sql.Decimal(5, 2), data.temperature)
        .input("overallRating", sql.VarChar(20), data.overallRating)
        .input("exceededParameters", sql.VarChar(500), data.exceededParameters)
        .input("notes", sql.NVarChar(sql.MAX), data.notes).query(`
          INSERT INTO water_quality (
            id, water_source_id, measured_at, measured_by, ph, turbidity, cod, bod,
            coliform, asen, lead, dissolved_oxygen, temperature, overall_rating,
            exceeded_parameters, notes
          )
          VALUES (
            @id, @waterSourceId, @measuredAt, @measuredBy, @ph, @turbidity, @cod, @bod,
            @coliform, @asen, @lead, @dissolvedOxygen, @temperature, @overallRating,
            @exceededParameters, @notes
          )
        `);

      return await this.findById(id);
    } catch (error) {
      logger.error("WaterQualityModel.create error:", error);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const pool = await getPool();  // ✅ FIX: Add await

      const result = await pool.request().input("id", sql.VarChar(36), id)
        .query(`
          SELECT wq.*, ws.name as water_source_name, u.full_name as measured_by_name
          FROM water_quality wq
          LEFT JOIN water_sources ws ON wq.water_source_id = ws.id
          LEFT JOIN users u ON wq.measured_by = u.id
          WHERE wq.id = @id
        `);

      return result.recordset[0] || null;
    } catch (error) {
      logger.error("WaterQualityModel.findById error:", error);
      throw error;
    }
  }

  static async getByWaterSourceId(waterSourceId, pagination = {}) {
    try {
      const pool = await getPool();  // ✅ FIX: Add await

      const { page = 1, limit = 20 } = pagination;
      const offset = (page - 1) * limit;

      const countResult = await pool
        .request()
        .input("waterSourceId", sql.VarChar(36), waterSourceId)
        .query(
          "SELECT COUNT(*) as total FROM water_quality WHERE water_source_id = @waterSourceId"
        );

      const total = countResult.recordset[0].total;

      const result = await pool
        .request()
        .input("waterSourceId", sql.VarChar(36), waterSourceId)
        .input("offset", sql.Int, offset)
        .input("limit", sql.Int, limit).query(`
          SELECT * FROM water_quality 
          WHERE water_source_id = @waterSourceId 
          ORDER BY measured_at DESC 
          OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
        `);

      const totalPages = Math.ceil(total / limit);

      return {
        items: result.recordset,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
          from: result.recordset.length > 0 ? offset + 1 : 0,
          to: result.recordset.length > 0 ? offset + result.recordset.length : 0
        }
      };
    } catch (error) {
      logger.error("WaterQualityModel.getByWaterSourceId error:", error);
      throw error;
    }
  }
  
  /**
   * ✅ NEW: Get latest measurement by water source
   */
  static async getLatestByWaterSource(waterSourceId) {
    try {
      const pool = await getPool();
      
      const result = await pool
        .request()
        .input("waterSourceId", sql.VarChar(36), waterSourceId)
        .query(`
          SELECT TOP 1 * FROM water_quality
          WHERE water_source_id = @waterSourceId
          ORDER BY measured_at DESC
        `);
      
      return result.recordset[0] || null;
    } catch (error) {
      logger.error("WaterQualityModel.getLatestByWaterSource error:", error);
      throw error;
    }
  }
  
  /**
   * ✅ NEW: Search with filters
   */
  static async search(filters = {}, pagination = {}) {
    try {
      const pool = await getPool();
      const { page = 1, limit = 20 } = pagination;
      const offset = (page - 1) * limit;
      
      let query = `
        SELECT wq.*, ws.name as water_source_name
        FROM water_quality wq
        LEFT JOIN water_sources ws ON wq.water_source_id = ws.id
        WHERE 1=1
      `;
      const request = pool.request();
      
      if (filters.waterSourceId) {
        query += " AND wq.water_source_id = @waterSourceId";
        request.input("waterSourceId", sql.VarChar(36), filters.waterSourceId);
      }
      
      if (filters.rating) {
        query += " AND wq.overall_rating = @rating";
        request.input("rating", sql.VarChar(20), filters.rating);
      }
      
      if (filters.startDate) {
        query += " AND wq.measured_at >= @startDate";
        request.input("startDate", sql.DateTime, filters.startDate);
      }
      
      if (filters.endDate) {
        query += " AND wq.measured_at <= @endDate";
        request.input("endDate", sql.DateTime, filters.endDate);
      }
      
      // Count total
      const countResult = await request.query(
        `SELECT COUNT(*) as total FROM (${query}) as temp`
      );
      const total = countResult.recordset[0].total;
      
      // Get paginated data
      query += " ORDER BY wq.measured_at DESC OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY";
      request.input("offset", sql.Int, offset);
      request.input("limit", sql.Int, limit);
      
      const result = await request.query(query);
      const totalPages = Math.ceil(total / limit);
      
      return {
        items: result.recordset,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
          from: result.recordset.length > 0 ? offset + 1 : 0,
          to: result.recordset.length > 0 ? offset + result.recordset.length : 0
        }
      };
    } catch (error) {
      logger.error("WaterQualityModel.search error:", error);
      throw error;
    }
  }
}

module.exports = WaterQualityModel;