const express = require("express");
const {
  getAnalytics,
  getDashboard,
  getTrends,
  exportAnalytics,
} = require("../controllers/analytics.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");

const router = express.Router();

// Dashboard route (for all authenticated users)
router.get("/dashboard", authenticate, getDashboard);

// Trends route (for analytics page)
router.get("/trends", authenticate, getTrends);

/**
 * @swagger
 * /analytics:
 *   get:
 *     summary: Get analytics data
 *     description: Returns water quality trends, comparisons, and statistics
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [quality_trend, source_comparison, report_stats, alert_summary]
 *         description: Type of analytics to retrieve
 *       - in: query
 *         name: waterSourceId
 *         schema:
 *           type: string
 *         description: Filter by water source
 *       - in: query
 *         name: province
 *         schema:
 *           type: string
 *         description: Filter by province code
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for analytics period
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for analytics period
 *       - in: query
 *         name: interval
 *         schema:
 *           type: string
 *           enum: [daily, weekly, monthly]
 *           default: monthly
 *         description: Time interval for trend data
 *     responses:
 *       200:
 *         description: Analytics data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     qualityTrends:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           date:
 *                             type: string
 *                           avgPh:
 *                             type: number
 *                           avgCod:
 *                             type: number
 *                           avgBod:
 *                             type: number
 *                     reportStats:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                         byStatus:
 *                           type: object
 *                         byPriority:
 *                           type: object
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not authorized (Agency/Admin only)
 */
router.get("/", authenticate, authorize("agency", "admin"), getAnalytics);

/**
 * @swagger
 * /analytics/export/{format}:
 *   get:
 *     summary: Export analytics report
 *     description: Export analytics data as Excel or PDF file
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: format
 *         required: true
 *         schema:
 *           type: string
 *           enum: [excel, pdf]
 *         description: Export format (excel or pdf)
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [quality_report, source_report, pollution_report]
 *         description: Type of report to export
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: File download
 *         content:
 *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
 *             schema:
 *               type: string
 *               format: binary
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       400:
 *         description: Invalid format specified
 */
router.get(
  "/export/:format",
  authenticate,
  authorize("agency", "admin"),
  exportAnalytics
);

module.exports = router;
