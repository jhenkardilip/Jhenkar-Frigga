import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTask,
  getTasks,
  updateTask,
} from '../controllers/taskController.js';
import protect from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import validateObjectId from '../middleware/validateObjectId.js';
import { createTaskValidators, updateTaskValidators } from '../middleware/validators.js';

const router = Router();

// Every task route requires a valid JWT. Controllers scope queries to req.user.
router.use(protect);

router
  .route('/')
  .post(createTaskValidators, validate, createTask)
  .get(getTasks);

router
  .route('/:id')
  .all(validateObjectId('id'))
  .get(getTask)
  .put(updateTaskValidators, validate, updateTask)
  .delete(deleteTask);

export default router;
