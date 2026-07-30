import express from 'express';
import {
  getAdminStats,
  getUsers,
  toggleBlockUser,
  getCompanies,
  deleteCompany,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Guard all administrative operations
router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getUsers);
router.put('/users/:id/block', toggleBlockUser);
router.get('/companies', getCompanies);
router.delete('/companies/:id', deleteCompany);

export default router;
