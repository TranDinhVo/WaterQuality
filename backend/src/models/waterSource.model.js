const { getPool, sql } = require("../config/database");
const logger = require("../utils/logger");
const { v4: uuidv4 } = require("uuid");

class WaterSourceModel {
  /**
   * Create water source
   */
  static async create(data) {
    try {
      const pool = getPool();

      const id = uuidv4();
      const result = await pool
        .request()
        .input("id", sql.VarChar(36), id)
        .input("name", sql.NVarChar(255), data.name)
        .input("type", sql.VarChar(50), data.type)
        .input("province", sql.VarChar(100), data.province)
        .input("district", sql.VarChar(100), data.district)
        .input("ward", sql.VarChar(100), data.ward)
        .input("address", sql.NVarChar(500), data.address)
        .input("latitude", sql.Decimal(10, 8), data.latitude)
        .input("longitude", sql.Decimal(11, 8), data.longitude)
        .input("description", sql.NVarChar(sql.MAX), data.description)
        .input("capacity", sql.Decimal(18, 2), data.capacity)
        .input("createdBy", sql.VarChar(36), data.createdBy).query(`
          INSERT INTO water_sources (
            id, name, type, province, district, ward, address,
            latitude, longitude, description, capacity, created_by
          )
          VALUES (
            @id, @name, @type, @province, @district, @ward, @address,
            @latitude, @longitude, @description, @capacity, @createdBy
          )
        `);

      // Avoid OUTPUT clause due to triggers, fetch the created record manually
      return await this.findById(id);
    } catch (error) {
      logger.error("WaterSourceModel.create error:", error);
      throw error;
    }
  }

  /**
   * Find by ID
   */
  static async findById(id) {
    try {
      const pool = getPool();

      const result = await pool.request().input("id", sql.VarChar(36), id)
        .query(`
          SELECT ws.*, u.username as created_by_username, u.full_name as created_by_name
          FROM water_sources ws
          LEFT JOIN users u ON ws.created_by = u.id
          WHERE ws.id = @id
        `);

      const source = result.recordset[0];
      if (!source) return null;

      // Get latest quality measurement
      const qualityResult = await pool.request().input("sourceId", sql.VarChar(36), id)
        .query(`
          SELECT TOP 1 *
          FROM water_quality
          WHERE water_source_id = @sourceId
          ORDER BY measured_at DESC
        `);

      // Get recent reports (last 5)
      const reportsResult = await pool.request().input("sourceId", sql.VarChar(36), id)
        .query(`
          SELECT TOP 5 
            r.id, r.code, r.description, r.priority_level, 
            r.status, r.created_at,
            u.full_name as reporter_name
          FROM reports r
          LEFT JOIN users u ON r.reported_by = u.id
          WHERE r.water_source_id = @sourceId
          ORDER BY r.created_at DESC
        `);

      return {
        ...source,
        latestQuality: qualityResult.recordset[0] || null,
        recentReports: reportsResult.recordset || []
      };
    } catch (error) {
      logger.error("WaterSourceModel.findById error:", error);
      throw error;
    }
  }

  /**
   * Get all with filters
   */
  static async getAll(filters = {}, pagination = {}) {
    try {
      const pool = getPool();

      const { page = 1, limit = 20 } = pagination;
      const offset = (page - 1) * limit;

      let query = "SELECT * FROM water_sources WHERE 1=1";
      const request = pool.request();

      if (filters.type) {
        query += " AND type = @type";
        request.input("type", sql.VarChar(50), filters.type);
      }

      if (filters.province) {
        query += " AND province = @province";
        request.input("province", sql.VarChar(100), filters.province);
      }

      if (filters.district) {
        query += " AND district = @district";
        request.input("district", sql.VarChar(100), filters.district);
      }

      if (filters.quality) {
        query += " AND latest_quality_rating = @quality";
        request.input("quality", sql.VarChar(20), filters.quality);
      }

      if (filters.search) {
        query += " AND name LIKE @search";
        request.input("search", sql.NVarChar(255), `%${filters.search}%`);
      }

      // Count total
      const countResult = await request.query(
        `SELECT COUNT(*) as total FROM (${query}) as temp`
      );
      const total = countResult.recordset[0].total;

      // Get paginated data
      query +=
        " ORDER BY created_at DESC OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY";
      request.input("offset", sql.Int, offset);
      request.input("limit", sql.Int, limit);

      const result = await request.query(query);

      return {
        data: result.recordset,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error("WaterSourceModel.getAll error:", error);
      throw error;
    }
  }

  /**
   * Update water source
   */
  static async update(id, data) {
    try {
      const pool = getPool();

      const fields = [];
      const request = pool.request().input("id", sql.VarChar(36), id);

      if (data.name !== undefined) {
        fields.push("name = @name");
        request.input("name", sql.NVarChar(255), data.name);
      }

      if (data.type !== undefined) {
        fields.push("type = @type");
        request.input("type", sql.VarChar(50), data.type);
      }

      if (data.description !== undefined) {
        fields.push("description = @description");
        request.input("description", sql.NVarChar(sql.MAX), data.description);
      }

      if (fields.length === 0) return null;

      fields.push("updated_at = dbo.GetVietnamTime()");

      await request.query(`
        UPDATE water_sources 
        SET ${fields.join(", ")}
        WHERE id = @id
      `);

      return await this.findById(id);
    } catch (error) {
      logger.error("WaterSourceModel.update error:", error);
      throw error;
    }
  }

  /**
   * Update latest quality
   */
  static async updateLatestQuality(id, rating, measuredAt) {
    try {
      const pool = getPool();

      await pool
        .request()
        .input("id", sql.VarChar(36), id)
        .input("rating", sql.VarChar(20), rating)
        .input("measuredAt", sql.DateTime, measuredAt).query(`
          UPDATE water_sources 
          SET latest_quality_rating = @rating,
              latest_measured_at = @measuredAt,
              updated_at = dbo.GetVietnamTime()
          WHERE id = @id
        `);
    } catch (error) {
      logger.error("WaterSourceModel.updateLatestQuality error:", error);
      throw error;
    }
  }

  /**
   * Delete water source
   */
  static async delete(id) {
    try {
      const pool = getPool();

      await pool
        .request()
        .input("id", sql.VarChar(36), id)
        .query("DELETE FROM water_sources WHERE id = @id");
    } catch (error) {
      logger.error("WaterSourceModel.delete error:", error);
      throw error;
    }
  }

  /**
   * Find nearby water sources
   */
  static async findNearby(latitude, longitude, radiusKm = 10, limit = 20) {
    try {
      const pool = getPool();

      // Approximate conversion: 1 degree ≈ 111km
      const latDiff = radiusKm / 111;
      const lngDiff = radiusKm / (111 * Math.cos((latitude * Math.PI) / 180));

      const result = await pool
        .request()
        .input("latitude", sql.Decimal(10, 8), latitude)
        .input("longitude", sql.Decimal(11, 8), longitude)
        .input("latDiff", sql.Decimal(10, 8), latDiff)
        .input("lngDiff", sql.Decimal(11, 8), lngDiff)
        .input("limit", sql.Int, limit).query(`
          SELECT *,
            (6371 * ACOS(
              COS(RADIANS(@latitude)) * COS(RADIANS(latitude)) *
              COS(RADIANS(longitude) - RADIANS(@longitude)) +
              SIN(RADIANS(@latitude)) * SIN(RADIANS(latitude))
            )) AS distance_km
          FROM water_sources
          WHERE latitude BETWEEN (@latitude - @latDiff) AND (@latitude + @latDiff)
            AND longitude BETWEEN (@longitude - @lngDiff) AND (@longitude + @lngDiff)
          ORDER BY distance_km
          OFFSET 0 ROWS FETCH NEXT @limit ROWS ONLY
        `);

      return result.recordset;
    } catch (error) {
      logger.error("WaterSourceModel.findNearby error:", error);
      throw error;
    }
  }
}

module.exports = WaterSourceModel;
