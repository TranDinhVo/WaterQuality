const express = require("express");
const { AdministrativeDivisionModel } = require("../models");
const { success } = require("../utils/responseHelper");
const logger = require("../utils/logger");

const router = express.Router();

/**
 * @swagger
 * /locations/provinces:
 *   get:
 *     summary: Get all provinces
 *     description: Returns list of all provinces in Vietnam
 *     tags: [Locations]
 *     responses:
 *       200:
 *         description: List of provinces
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       code:
 *                         type: string
 *                       name:
 *                         type: string
 *                       level:
 *                         type: string
 *                         enum: [province]
 */
router.get("/provinces", async (req, res, next) => {
  try {
    const provinces = await AdministrativeDivisionModel.getProvinces();
    return success(res, provinces);
  } catch (error) {
    logger.error("Location.getProvinces error:", error);
    next(error);
  }
});

/**
 * @swagger
 * /locations/provinces/{id}/districts:
 *   get:
 *     summary: Get districts by province
 *     description: Returns list of districts in a province
 *     tags: [Locations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Province ID
 *     responses:
 *       200:
 *         description: List of districts
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       code:
 *                         type: string
 *                       name:
 *                         type: string
 *                       parent_id:
 *                         type: string
 *                       level:
 *                         type: string
 *                         enum: [district]
 */
router.get("/provinces/:id/districts", async (req, res, next) => {
  try {
    const districts = await AdministrativeDivisionModel.getDistrictsByProvince(
      req.params.id
    );
    return success(res, districts);
  } catch (error) {
    logger.error("Location.getDistrictsByProvince error:", error);
    next(error);
  }
});

/**
 * @swagger
 * /locations/districts/{id}/wards:
 *   get:
 *     summary: Get wards by district
 *     description: Returns list of wards in a district
 *     tags: [Locations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: District ID
 *     responses:
 *       200:
 *         description: List of wards
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       code:
 *                         type: string
 *                       name:
 *                         type: string
 *                       parent_id:
 *                         type: string
 *                       level:
 *                         type: string
 *                         enum: [ward]
 */
router.get("/districts/:id/wards", async (req, res, next) => {
  try {
    const wards = await AdministrativeDivisionModel.getWardsByDistrict(
      req.params.id
    );
    return success(res, wards);
  } catch (error) {
    logger.error("Location.getWardsByDistrict error:", error);
    next(error);
  }
});

module.exports = router;
