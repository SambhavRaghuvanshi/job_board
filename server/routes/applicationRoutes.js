import express from 'express';
import {
  applyJob,
  getApplications,
  updateApplicationStatus,
} from '../controllers/applicationController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.post('/apply', protect, authorize('candidate'), upload.single('resume'), applyJob);
router.get('/', protect, getApplications);
router.put('/:id', protect, authorize('employer', 'admin'), updateApplicationStatus);

export default router;
