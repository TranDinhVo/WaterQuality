const { AdministrativeDivisionModel } = require('../models');
const { success, badRequest } = require('../utils/responseHelper');
const logger = require('../utils/logger');

/**
 * Location Controller
 * Handle administrative divisions (provinces, districts, wards)
 */
class LocationController {
  /**
   * Get all provinces
   */
  static async getProvinces(req, res, next) {
    try {
      const provinces = await AdministrativeDivisionModel.getProvinces();
      return success(res, provinces, 'Provinces retrieved successfully');
    } catch (error) {
      logger.error('LocationController.getProvinces error:', error);
      next(error);
    }
  }
  
  /**
   * Get districts by province
   */
  static async getDistricts(req, res, next) {
    try {
      const { provinceId } = req.params;
      
      const districts = await AdministrativeDivisionModel.getDistrictsByProvince(provinceId);
      return success(res, districts, 'Districts retrieved successfully');
    } catch (error) {
      logger.error('LocationController.getDistricts error:', error);
      next(error);
    }
  }
  
  /**
   * Get wards by district
   */
  static async getWards(req, res, next) {
    try {
      const { districtId } = req.params;
      
      const wards = await AdministrativeDivisionModel.getWardsByDistrict(districtId);
      return success(res, wards, 'Wards retrieved successfully');
    } catch (error) {
      logger.error('LocationController.getWards error:', error);
      next(error);
    }
  }
  
  /**
   * Search location by name
   */
  static async searchLocation(req, res, next) {
    try {
      const { query } = req.query;
      
      if (!query || query.length < 2) {
        return badRequest(res, 'Search query must be at least 2 characters');
      }
      
      const results = await AdministrativeDivisionModel.search(query);
      return success(res, results, 'Search results retrieved successfully');
    } catch (error) {
      logger.error('LocationController.searchLocation error:', error);
      next(error);
    }
  }
  
  /**
   * Get full path for a location (province > district > ward)
   */
  static async getFullPath(req, res, next) {
    try {
      const { id } = req.params;
      
      const path = await AdministrativeDivisionModel.getFullPath(id);
      return success(res, path, 'Location path retrieved successfully');
    } catch (error) {
      logger.error('LocationController.getFullPath error:', error);
      next(error);
    }
  }
}

module.exports = LocationController;