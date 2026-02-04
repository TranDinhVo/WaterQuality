const { getPool, sql } = require("../config/database");
const logger = require("../utils/logger");

class AdministrativeDivisionModel {
  static async getProvinces() {
    try {
      const pool = await getPool();  // ✅ FIX: Add await

      const result = await pool.request().query(`
          SELECT * FROM administrative_divisions 
          WHERE level = 'province' 
          ORDER BY name
        `);

      return result.recordset;
    } catch (error) {
      logger.error("AdministrativeDivisionModel.getProvinces error:", error);
      throw error;
    }
  }

  static async getDistrictsByProvince(provinceId) {
    try {
      const pool = await getPool();  // ✅ FIX: Add await

      const result = await pool
        .request()
        .input("provinceId", sql.VarChar(36), provinceId).query(`
          SELECT * FROM administrative_divisions 
          WHERE level = 'district' AND parent_id = @provinceId
          ORDER BY name
        `);

      return result.recordset;
    } catch (error) {
      logger.error(
        "AdministrativeDivisionModel.getDistrictsByProvince error:",
        error
      );
      throw error;
    }
  }

  static async getWardsByDistrict(districtId) {
    try {
      const pool = await getPool();  // ✅ FIX: Add await

      const result = await pool
        .request()
        .input("districtId", sql.VarChar(36), districtId).query(`
          SELECT * FROM administrative_divisions 
          WHERE level = 'ward' AND parent_id = @districtId
          ORDER BY name
        `);

      return result.recordset;
    } catch (error) {
      logger.error(
        "AdministrativeDivisionModel.getWardsByDistrict error:",
        error
      );
      throw error;
    }
  }

  static async findByCode(code) {
    try {
      const pool = await getPool();  // ✅ FIX: Add await

      const result = await pool
        .request()
        .input("code", sql.VarChar(20), code)
        .query("SELECT * FROM administrative_divisions WHERE code = @code");

      return result.recordset[0] || null;
    } catch (error) {
      logger.error("AdministrativeDivisionModel.findByCode error:", error);
      throw error;
    }
  }
  
  /**
   * ✅ NEW: Search locations by name
   */
  static async search(query) {
    try {
      const pool = await getPool();
      
      const result = await pool
        .request()
        .input("query", sql.NVarChar(255), `%${query}%`)
        .query(`
          SELECT * FROM administrative_divisions 
          WHERE name LIKE @query
          ORDER BY level, name
        `);
      
      return result.recordset;
    } catch (error) {
      logger.error("AdministrativeDivisionModel.search error:", error);
      throw error;
    }
  }
  
  /**
   * ✅ NEW: Get full path (province > district > ward)
   */
  static async getFullPath(id) {
    try {
      const pool = await getPool();
      
      const result = await pool
        .request()
        .input("id", sql.VarChar(36), id)
        .query(`
          WITH LocationPath AS (
            SELECT 
              id, 
              name, 
              level, 
              parent_id,
              CAST(name AS NVARCHAR(MAX)) as path,
              0 as depth
            FROM administrative_divisions
            WHERE id = @id
            
            UNION ALL
            
            SELECT 
              ad.id,
              ad.name,
              ad.level,
              ad.parent_id,
              CAST(ad.name + ' > ' + lp.path AS NVARCHAR(MAX)),
              lp.depth + 1
            FROM administrative_divisions ad
            INNER JOIN LocationPath lp ON ad.id = lp.parent_id
          )
          SELECT TOP 1 * FROM LocationPath
          ORDER BY depth DESC
        `);
      
      return result.recordset[0] || null;
    } catch (error) {
      logger.error("AdministrativeDivisionModel.getFullPath error:", error);
      throw error;
    }
  }
}

module.exports = AdministrativeDivisionModel;