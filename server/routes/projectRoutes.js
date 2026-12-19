import { Router } from 'express';
import {
  createProject,
  deleteProject,
  getProject,
  getProjects,
  updateProject,
} from '../controllers/projectController.js';
import protect from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import validateObjectId from '../middleware/validateObjectId.js';
import {
  createProjectValidators,
  updateProjectValidators,
} from '../middleware/validators.js';

const router = Router();

// Every project route requires a valid JWT. Controllers scope queries to req.user.
router.use(protect);

router
  .route('/')
  .post(createProjectValidators, validate, createProject)
  .get(getProjects);

router
  .route('/:id')
  .all(validateObjectId('id'))
  .get(getProject)
  .put(updateProjectValidators, validate, updateProject)
  .delete(deleteProject);

export default router;
