import { Router } from 'express';
import { getAllEmployees } from '../controllers/employee.controller';

const router = Router();

// GET /api/employees - Get all employees
router.get('/', getAllEmployees);

export default router;
