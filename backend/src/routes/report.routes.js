const express = require("express");
const {
  getReports,
  getReportById,
  createReport,
  updateReport,
  recalculatePriority,
  deleteReport,
  getReportHistory,
} = require("../controllers/report.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");
const { uploadSingle } = require("../middleware/upload.middleware");

const router = express.Router();

/**
 * @swagger
 * /reports/{id}/history:
 *   get:
 *     summary: Get report processing history
 *     description: Returns the history of status changes for a report
 *     tags: [Reports]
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
 *         description: List of history entries
 */
router.get("/:id/history", authenticate, getReportHistory);

// ... existing routes ...

/**
 * @swagger
 * /reports/{id}/recalculate-priority:
 *   post:
 *     summary: Recalculate AI priority score
 *     description: Triggers AI recalculation of report priority based on keywords, nearby reports, and history
 *     tags: [Reports]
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
 *         description: Priority recalculated
 *       404:
 *         description: Report not found
 */
router.post(
  "/:id/recalculate-priority",
  authenticate,
  authorize("agency", "admin"),
  recalculatePriority
);

/**
 * @swagger
 * /reports/{id}:
 *   delete:
 *     summary: Delete report
 *     description: Permanently delete a report
 *     tags: [Reports]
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
 *         description: Report deleted
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Report not found
 */
router.delete("/:id", authenticate, authorize("agency", "admin"), deleteReport);

module.exports = router;

/**
 * @swagger
 * /reports:
 *   get:
 *     summary: Get all reports
 *     description: Returns reports filtered by user role. Users see their own reports, agencies see reports in their area.
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [new, processing, checked, completed]
 *         description: Filter by status
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [urgent, high, medium, low]
 *         description: Filter by priority level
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
 *     responses:
 *       200:
 *         description: List of reports
 *       401:
 *         description: Not authenticated
 */
router.get("/", authenticate, getReports);

/**
 * @swagger
 * /reports/{id}:
 *   get:
 *     summary: Get report by ID
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Report ID
 *     responses:
 *       200:
 *         description: Report details
 *       404:
 *         description: Report not found
 */
router.get("/:id", authenticate, getReportById);

/**
 * @swagger
 * /reports:
 *   post:
 *     summary: Create new pollution report
 *     description: Create a new pollution report with AI-calculated priority score
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - latitude
 *               - longitude
 *               - description
 *             properties:
 *               latitude:
 *                 type: number
 *                 description: Latitude of pollution location
 *               longitude:
 *                 type: number
 *                 description: Longitude of pollution location
 *               description:
 *                 type: string
 *                 description: Detailed description of pollution
 *               waterSourceId:
 *                 type: string
 *                 description: Related water source ID (optional)
 *               report_image:
 *                 type: string
 *                 format: binary
 *                 description: Photo evidence
 *     responses:
 *       201:
 *         description: Report created with AI priority score
 *       400:
 *         description: Validation error
 */
router.post("/", authenticate, uploadSingle("report_image"), createReport);

/**
 * @swagger
 * /reports/{id}:
 *   put:
 *     summary: Update report status
 *     description: Update report status, assign to user
 *     tags: [Reports]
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
 *               status:
 *                 type: string
 *                 enum: [new, processing, checked, completed]
 *               assignedTo:
 *                 type: string
 *                 description: User ID to assign
 *               processingNotes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Report updated
 *       403:
 *         description: Not authorized
 */
router.put("/:id", authenticate, authorize("agency", "admin"), updateReport);

/**
 * @swagger
 * /reports/{id}/recalculate-priority:
 *   post:
 *     summary: Recalculate AI priority score
 *     description: Triggers AI recalculation of report priority based on keywords, nearby reports, and history
 *     tags: [Reports]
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
 *         description: Priority recalculated
 *       404:
 *         description: Report not found
 */
router.post(
  "/:id/recalculate-priority",
  authenticate,
  authorize("agency", "admin"),
  recalculatePriority
);

module.exports = router;
