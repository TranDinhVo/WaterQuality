const express = require("express");
const AlertController = require("../controllers/alert.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");

const router = express.Router();

/**
 * @swagger
 * /alerts:
 *   get:
 *     summary: Get all alerts with pagination
 *     tags: [Alerts]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: severity
 *         schema:
 *           type: string
 *           enum: [warning, danger]
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, acknowledged, resolved]
 *     responses:
 *       200:
 *         description: List of alerts
 */
router.get("/", AlertController.getAll);

/**
 * @swagger
 * /alerts/active:
 *   get:
 *     summary: Get active water quality alerts
 *     description: Returns all active alerts that haven't been resolved
 *     tags: [Alerts]
 *     parameters:
 *       - in: query
 *         name: severity
 *         schema:
 *           type: string
 *           enum: [warning, danger]
 *         description: Filter by alert severity
 *       - in: query
 *         name: province
 *         schema:
 *           type: string
 *         description: Filter by province code
 *     responses:
 *       200:
 *         description: List of active alerts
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
 *                       water_source_id:
 *                         type: string
 *                       alert_type:
 *                         type: string
 *                       severity:
 *                         type: string
 *                         enum: [warning, danger]
 *                       message:
 *                         type: string
 *                       status:
 *                         type: string
 *                         enum: [active, acknowledged, resolved]
 *                       created_at:
 *                         type: string
 *                         format: date-time
 */
router.get("/active", AlertController.getActive);

/**
 * @swagger
 * /alerts/{id}/status:
 *   put:
 *     summary: Update alert status
 *     description: Update the status of an alert (acknowledge or resolve)
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Alert ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [active, acknowledged, resolved]
 *                 description: New alert status
 *     responses:
 *       200:
 *         description: Alert status updated
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not authorized (Agency/Admin only)
 *       404:
 *         description: Alert not found
 */
router.put(
  "/:id/status",
  authenticate,
  authorize("agency", "admin"),
  AlertController.updateStatus
);

module.exports = router;
