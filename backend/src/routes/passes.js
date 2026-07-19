import express from 'express';
import { body } from 'express-validator';
import { applyPass, getMyPass, renewPass, verifyPass } from '../controllers/passController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

// All routes here are protected for authenticated users
router.use(protect);

router.post(
  '/apply-pass',
  authorize('passenger', 'student'),
  [
    body('passType').isIn(['student', 'general', 'senior']).withMessage('Invalid pass type specified'),
    body('route').trim().notEmpty().withMessage('Transit route coverage is required'),
    body('duration').isIn(['monthly', 'quarterly', 'yearly']).withMessage('Invalid pass duration specified'),
  ],
  validateRequest,
  applyPass
);

router.get('/my-pass', authorize('passenger', 'student'), getMyPass);

router.put(
  '/renew-pass',
  authorize('passenger', 'student'),
  [
    body('passId').notEmpty().withMessage('Pass ID is required to process renewal'),
  ],
  validateRequest,
  renewPass
);

router.post(
  '/verify-pass',
  authorize('conductor', 'admin'),
  [
    body('token').notEmpty().withMessage('Signed verification token is required to inspect pass'),
  ],
  validateRequest,
  verifyPass
);

export default router;
