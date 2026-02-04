const express = require("express");
const {
  getAgencyDashboard,
  getAdminDashboard,
} = require("../controllers/dashboard.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");

const router = express.Router();

/**
 * @swagger
 * /dashboard/agency:
 *   get:
 *     summary: Get agency dashboard statistics
 *     description: Returns dashboard statistics for agency users including water sources, quality distribution, and pending reports in their managed area
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Agency dashboard data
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
 *                     overview:
 *                       type: object
 *                       properties:
 *                         totalSources:
 *                           type: integer
 *                         qualityDistribution:
 *                           type: object
 *                           properties:
 *                             safe:
 *                               type: integer
 *                             warning:
 *                               type: integer
 *                             danger:
 *                               type: integer
 *                         pendingReports:
 *                           type: integer
 *                         urgentReports:
 *                           type: integer
 *                     recentReports:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Report'
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not authorized (Agency only)
 */
router.get("/agency", authenticate, authorize("agency"), getAgencyDashboard);

/**
 * @swagger
 * /dashboard/admin:
 *   get:
 *     summary: Get admin dashboard statistics
 *     description: Returns system-wide dashboard statistics for administrators
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin dashboard data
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
 *                     overview:
 *                       type: object
 *                       properties:
 *                         usersByRole:
 *                           type: object
 *                           properties:
 *                             user:
 *                               type: integer
 *                             agency:
 *                               type: integer
 *                             admin:
 *                               type: integer
 *                         totalSources:
 *                           type: integer
 *                         reportsByStatus:
 *                           type: object
 *                     recentActivities:
 *                       type: array
 *                       items:
 *                         type: object
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not authorized (Admin only)
 */
router.get("/admin", authenticate, authorize("admin"), getAdminDashboard);

module.exports = router;
