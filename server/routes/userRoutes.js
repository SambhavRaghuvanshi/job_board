import express from 'express';
import {
  getProfile,
  updateProfile,
  toggleSaveJob,
  getSavedJobs,
  getNotifications,
  markNotificationRead,
} from '../controllers/userController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.get('/profile', protect, getProfile);

// Handle multiple file upload fields in profile updates
router.put(
  '/profile',
  protect,
  upload.fields([
    { name: 'avatar', maxCount: 1 },
    { name: 'resume', maxCount: 1 },
    { name: 'logo', maxCount: 1 },
  ]),
  updateProfile
);

router.post('/save-job/:jobId', protect, authorize('candidate'), toggleSaveJob);
router.get('/saved-jobs', protect, authorize('candidate'), getSavedJobs);
router.get('/notifications', protect, getNotifications);
router.put('/notifications/:id/read', protect, markNotificationRead);

export default router;
