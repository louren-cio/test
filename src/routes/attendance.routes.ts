import { Router } from 'express';
import { syncAttendance, addUser } from '../controllers/attendance.controller';

const router = Router();

// POST /api/attendance/sync
router.post('/sync', syncAttendance);

// POST /api/attendance/user
router.post('/user', addUser);

export default router;
