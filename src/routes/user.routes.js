import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { getMe, updateMe } from '../controllers/user.controller.js';

const router = Router();

router.use(protect);

router.get('/me', getMe);
router.patch('/me', updateMe);

export default router;