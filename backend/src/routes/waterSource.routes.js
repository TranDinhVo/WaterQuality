const express = require("express");
const WaterSourceController = require("../controllers/waterSource.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");

const router = express.Router();

/**
 * @swagger
 * /water-sources:
 *   get:
 *     summary: Get all water sources
 *     tags: [Water Sources]
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [river, lake, well, stream, canal]
 *         description: Filter by water source type
 *       - in: query
 *         name: province
 *         schema:
 *           type: string
 *         description: Filter by province code
 *       - in: query
 *         name: quality
 *         schema:
 *           type: string
 *           enum: [safe, warning, danger]
 *         description: Filter by quality rating
 *     responses:
 *       200:
 *         description: List of water sources
 */
router.get("/", WaterSourceController.getAll);

/**
 * @swagger
 * /water-sources/nearby:
 *   get:
 *     summary: Find nearby water sources
 *     tags: [Water Sources]
 *     parameters:
 *       - in: query
 *         name: lat
 *         required: true
 *         schema:
 *           type: number
 *         description: Latitude
 *       - in: query
 *         name: lng
 *         required: true
 *         schema:
 *           type: number
 *         description: Longitude
 *       - in: query
 *         name: radius
 *         schema:
 *           type: number
 *           default: 10
 *         description: Search radius in km
 *     responses:
 *       200:
 *         description: List of nearby water sources
 */
router.get("/nearby", WaterSourceController.findNearby);

/**
 * @swagger
 * /water-sources/{id}/nearby-reports:
 *   get:
 *     summary: Get nearby pollution reports for a water source (Geofencing)
 *     tags: [Water Sources]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Water source ID
 *       - in: query
 *         name: radius
 *         schema:
 *           type: number
 *           default: 5
 *         description: Search radius in km
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *           default: 10
 *         description: Maximum number of reports
 *     responses:
 *       200:
 *         description: List of nearby reports
 *       404:
 *         description: Water source not found
 */
router.get("/:id/nearby-reports", WaterSourceController.getNearbyReports);

/**
 * @swagger
 * /water-sources/{id}:
 *   get:
 *     summary: Get water source by ID
 *     tags: [Water Sources]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Water source ID
 *     responses:
 *       200:
 *         description: Water source details
 *       404:
 *         description: Water source not found
 */
router.get("/:id", WaterSourceController.getById);

/**
 * @swagger
 * /water-sources:
 *   post:
 *     summary: Create new water source
 *     tags: [Water Sources]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - type
 *               - province
 *               - district
 *               - latitude
 *               - longitude
 *             properties:
 *               name:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [river, lake, well, stream, canal]
 *               province:
 *                 type: string
 *               district:
 *                 type: string
 *               latitude:
 *                 type: number
 *               longitude:
 *                 type: number
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Water source created
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not authorized
 */
router.post("/", authenticate, authorize("agency", "admin"), WaterSourceController.create);

/**
 * @swagger
 * /water-sources/{id}:
 *   put:
 *     summary: Update water source
 *     tags: [Water Sources]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Water source updated
 *       404:
 *         description: Not found
 */
router.put(
  "/:id",
  authenticate,
  authorize("agency", "admin"),
  WaterSourceController.update
);

// Also support PATCH method
router.patch(
  "/:id",
  authenticate,
  authorize("agency", "admin"),
  WaterSourceController.update
);

/**
 * @swagger
 * /water-sources/{id}:
 *   delete:
 *     summary: Delete water source
 *     tags: [Water Sources]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Water source deleted
 *       404:
 *         description: Not found
 */
router.delete("/:id", authenticate, authorize("admin"), WaterSourceController.delete);

module.exports = router;
