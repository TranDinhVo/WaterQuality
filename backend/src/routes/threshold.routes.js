const express = require('express');
const ThresholdController = require('../controllers/threshold.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * /thresholds:
 *   get:
 *     summary: Get all water quality thresholds
 *     tags: [Thresholds]
 *     responses:
 *       200:
 *         description: List of all parameter thresholds
 */
router.get('/', ThresholdController.getAllThresholds);

/**
 * @swagger
 * /thresholds/{parameter}:
 *   get:
 *     summary: Get threshold by parameter name
 *     tags: [Thresholds]
 *     parameters:
 *       - in: path
 *         name: parameter
 *         required: true
 *         schema:
 *           type: string
 *           enum: [ph, turbidity, cod, bod, coliform, asen, lead, dissolved_oxygen, temperature]
 *     responses:
 *       200:
 *         description: Threshold details
 *       404:
 *         description: Threshold not found
 */
router.get('/:parameter', ThresholdController.getThresholdByParameter);

/**
 * @swagger
 * /thresholds/{parameter}:
 *   put:
 *     summary: Update threshold values
 *     tags: [Thresholds]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: parameter
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               safeMin:
 *                 type: number
 *               safeMax:
 *                 type: number
 *               warningMin:
 *                 type: number
 *               warningMax:
 *                 type: number
 *               dangerThresholdLow:
 *                 type: number
 *               dangerThresholdHigh:
 *                 type: number
 *     responses:
 *       200:
 *         description: Threshold updated
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not authorized (Admin only)
 *       404:
 *         description: Threshold not found
 */
router.put(
  '/:parameter',
  authenticate,
  authorize('admin'),
  ThresholdController.updateThreshold
);

module.exports = router;