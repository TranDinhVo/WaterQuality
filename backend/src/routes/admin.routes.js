const express = require("express");
const {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  toggleUserLock,
  lockUser,
  unlockUser,
  getActivityLogs,
  updateConfig,
} = require("../controllers/admin.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");

const router = express.Router();

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: Get all users
 *     description: Returns list of all users in the system (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [user, agency, admin]
 *         description: Filter by role
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, locked, pending]
 *         description: Filter by status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by username, email, or name
 *     responses:
 *       200:
 *         description: List of users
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
 *                     $ref: '#/components/schemas/User'
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not authorized (Admin only)
 */
router.get("/users", authenticate, authorize("admin"), getUsers);

/**
 * @swagger
 * /admin/users:
 *   post:
 *     summary: Create new user
 *     description: Create a new user account (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Validation error or username/email exists
 */
router.post("/users", authenticate, authorize("admin"), createUser);

/**
 * @swagger
 * /admin/users/{id}:
 *   patch:
 *     summary: Update user
 *     description: Update user details (Admin only)
 *     tags: [Admin]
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
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       200:
 *         description: User updated successfully
 *       404:
 *         description: User not found
 */
router.patch("/users/:id", authenticate, authorize("admin"), updateUser);

/**
 * @swagger
 * /admin/users/{id}:
 *   delete:
 *     summary: Delete user
 *     description: Delete a user account (Admin only)
 *     tags: [Admin]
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
 *         description: User deleted successfully
 *       400:
 *         description: Cannot delete user with related data
 *       404:
 *         description: User not found
 */
router.delete("/users/:id", authenticate, authorize("admin"), deleteUser);

/**
 * Lock user account
 */
router.post("/users/:id/lock", authenticate, authorize("admin"), lockUser);

/**
 * Unlock user account
 */
router.post("/users/:id/unlock", authenticate, authorize("admin"), unlockUser);

/**
 * @swagger
 * /admin/users/{id}/toggle-lock:
 *   put:
 *     summary: Lock or unlock user account
 *     description: Toggle user account lock status
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     responses:
 *       200:
 *         description: User lock status toggled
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
 *                     status:
 *                       type: string
 *                       enum: [active, locked]
 *       404:
 *         description: User not found
 */
router.put(
  "/users/:id/toggle-lock",
  authenticate,
  authorize("admin"),
  toggleUserLock
);

/**
 * @swagger
 * /admin/logs:
 *   get:
 *     summary: Get activity logs
 *     description: Returns system activity logs for auditing
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Filter by user ID
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *         description: Filter by action type (CREATE, UPDATE, DELETE, LOGIN, etc.)
 *       - in: query
 *         name: module
 *         schema:
 *           type: string
 *         description: Filter by module (USER, WATER_SOURCE, REPORT, etc.)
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
 *         description: List of activity logs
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
 *                     logs:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           user_id:
 *                             type: string
 *                           username:
 *                             type: string
 *                           action:
 *                             type: string
 *                           module:
 *                             type: string
 *                           description:
 *                             type: string
 *                           created_at:
 *                             type: string
 *                             format: date-time
 *                     pagination:
 *                       type: object
 */
router.get("/logs", authenticate, authorize("admin"), getActivityLogs);

/**
 * @swagger
 * /admin/config:
 *   put:
 *     summary: Update system configuration
 *     description: Update system configuration values
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               configKey:
 *                 type: string
 *                 description: Configuration key to update
 *               configValue:
 *                 type: string
 *                 description: New value
 *     responses:
 *       200:
 *         description: Configuration updated
 *       400:
 *         description: Invalid configuration
 */
router.put("/config", authenticate, authorize("admin"), updateConfig);

// Nested threshold routes (proxied to threshold controller)
const ThresholdController = require("../controllers/threshold.controller");

router.get("/thresholds", authenticate, authorize("admin"), ThresholdController.getAllThresholds);
router.get("/thresholds/:parameter", authenticate, authorize("admin"), ThresholdController.getThresholdByParameter);
router.put("/thresholds/:parameter", authenticate, authorize("admin"), ThresholdController.updateThreshold);
router.patch("/thresholds/:parameter", authenticate, authorize("admin"), ThresholdController.updateThreshold);

module.exports = router;
