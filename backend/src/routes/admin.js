import express from 'express';
import { body } from 'express-validator';
import {
  getAllUsers,
  getAllApplications,
  approveApplication,
  rejectApplication,
  deleteApplication,
  suspendUser,
  getAnalytics,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

// Strict RBAC: All endpoints here require authentication and Admin privileges
router.use(protect);
router.use(authorize('admin'));

router.get('/users', getAllUsers);

router.get('/applications', getAllApplications);

router.put('/applications/:id/approve', approveApplication);

router.put(
  '/applications/:id/reject',
  [
    body('reason').trim().notEmpty().withMessage('Please specify a rejection reason for auditing purposes'),
  ],
  validateRequest,
  rejectApplication
);

router.delete('/applications/:id', deleteApplication);

router.put('/users/:id/suspend', suspendUser);

router.get('/analytics', getAnalytics);

export default router;
