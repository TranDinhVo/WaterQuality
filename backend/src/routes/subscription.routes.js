const express = require("express");
const SubscriptionController = require("../controllers/subscription.controller");
const { authenticate } = require("../middleware/auth.middleware");

const router = express.Router();

// All subscription routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /subscriptions:
 *   get:
 *     summary: Get user's water source subscriptions
 *     description: Returns list of water sources the user is subscribed to for alerts
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of subscriptions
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
 *                       water_source_name:
 *                         type: string
 *                       notify_alert:
 *                         type: boolean
 *                       notify_quality_change:
 *                         type: boolean
 *       401:
 *         description: Not authenticated
 */
router.get("/", SubscriptionController.getMySubscriptions);

/**
 * @swagger
 * /subscriptions:
 *   post:
 *     summary: Subscribe to a water source
 *     description: Subscribe to receive alerts for a water source
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - waterSourceId
 *             properties:
 *               waterSourceId:
 *                 type: string
 *                 format: uuid
 *                 description: ID of water source to subscribe to
 *               notifyAlert:
 *                 type: boolean
 *                 default: true
 *                 description: Receive pollution alerts
 *               notifyQualityChange:
 *                 type: boolean
 *                 default: true
 *                 description: Receive quality change notifications
 *     responses:
 *       201:
 *         description: Subscription created
 *       400:
 *         description: Already subscribed or validation error
 */
router.post("/", SubscriptionController.create);

/**
 * @swagger
 * /subscriptions/{waterSourceId}:
 *   delete:
 *     summary: Unsubscribe from a water source
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: waterSourceId
 *         required: true
 *         schema:
 *           type: string
 *         description: Water source ID to unsubscribe from
 *     responses:
 *       200:
 *         description: Subscription deleted
 *       404:
 *         description: Subscription not found
 */
router.delete("/:waterSourceId", SubscriptionController.delete);

module.exports = router;
