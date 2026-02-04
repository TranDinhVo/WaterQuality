const express = require("express");
const {
  inputQualityData,
  searchQualityData,
  getQualityById,
  getQualityHistory,
  compareQuality
} = require("../controllers/waterQuality.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validation.middleware");
const { 
  createWaterQualitySchema, 
  filterWaterQualitySchema 
} = require("../validators/waterQuality.validator");

const router = express.Router();

/**
 * @swagger
 * /water-quality:
 *   post:
 *     summary: Input water quality measurement data
 *     description: Record new water quality measurements for a specific water source. Automatically evaluates quality rating and triggers alerts if thresholds are exceeded.
 *     tags: [Water Quality]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/WaterQualityInput'
 *     responses:
 *       201:
 *         description: Quality data recorded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Quality data recorded successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     qualityData:
 *                       $ref: '#/components/schemas/WaterQuality'
 *                     evaluation:
 *                       type: object
 *                       properties:
 *                         overallRating:
 *                           type: string
 *                           enum: [safe, warning, danger]
 *                         exceededParams:
 *                           type: array
 *                           items:
 *                             type: string
 *                         recommendation:
 *                           type: string
 *       400:
 *         description: Validation error
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not authorized (Agency/Admin only)
 *       404:
 *         description: Water source not found
 */
router.post(
  "/",
  authenticate,
  authorize("agency", "admin"),
  validate(createWaterQualitySchema),
  inputQualityData
);

/**
 * @swagger
 * /water-quality/search:
 *   get:
 *     summary: Search water quality data
 *     description: Search and filter water quality measurements with pagination support
 *     tags: [Water Quality]
 *     parameters:
 *       - in: query
 *         name: waterSourceId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by water source ID
 *       - in: query
 *         name: rating
 *         schema:
 *           type: string
 *           enum: [safe, warning, danger]
 *         description: Filter by quality rating
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for date range filter (YYYY-MM-DD)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for date range filter (YYYY-MM-DD)
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *           minimum: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *           minimum: 1
 *           maximum: 100
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Water quality data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     items:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/WaterQuality'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       400:
 *         description: Invalid query parameters
 */
router.get(
  "/search",
  validate(filterWaterQualitySchema, 'query'),
  searchQualityData
);

/**
 * @swagger
 * /water-quality/{id}:
 *   get:
 *     summary: Get water quality record by ID
 *     tags: [Water Quality]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Water quality record ID
 *     responses:
 *       200:
 *         description: Quality data retrieved successfully
 *       404:
 *         description: Quality record not found
 */
router.get(
  "/:id",
  getQualityById
);

/**
 * @swagger
 * /water-quality/history/{waterSourceId}:
 *   get:
 *     summary: Get quality history for a water source
 *     description: Retrieve paginated history of all water quality measurements for a specific water source, ordered by measurement date (newest first)
 *     tags: [Water Quality]
 *     parameters:
 *       - in: path
 *         name: waterSourceId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Water source ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *           minimum: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *           minimum: 1
 *           maximum: 100
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Quality history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Quality history retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     items:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/WaterQuality'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       404:
 *         description: Water source not found
 */
router.get(
  "/history/:waterSourceId",
  getQualityHistory
);

/**
 * @swagger
 * /water-quality/compare:
 *   get:
 *     summary: Compare two quality measurements
 *     description: Compare water quality parameters between two measurements to analyze changes over time
 *     tags: [Water Quality]
 *     parameters:
 *       - in: query
 *         name: currentId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID of the current (newer) measurement
 *       - in: query
 *         name: previousId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID of the previous (older) measurement
 *     responses:
 *       200:
 *         description: Quality comparison completed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Quality comparison completed
 *                 data:
 *                   type: object
 *                   properties:
 *                     current:
 *                       $ref: '#/components/schemas/WaterQuality'
 *                     previous:
 *                       $ref: '#/components/schemas/WaterQuality'
 *                     comparison:
 *                       type: object
 *                       properties:
 *                         changes:
 *                           type: object
 *                           description: Object containing parameter changes (delta values)
 *                           additionalProperties:
 *                             type: object
 *                             properties:
 *                               previous:
 *                                 type: number
 *                               current:
 *                                 type: number
 *                               change:
 *                                 type: number
 *                               trend:
 *                                 type: string
 *                                 enum: [improved, worsened, stable]
 *                         overallTrend:
 *                           type: string
 *                           enum: [improved, worsened, stable]
 *       400:
 *         description: Both currentId and previousId are required
 *       404:
 *         description: One or both quality records not found
 */
router.get(
  "/compare",
  compareQuality
);

module.exports = router;