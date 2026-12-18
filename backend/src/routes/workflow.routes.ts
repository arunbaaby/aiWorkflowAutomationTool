import { Router } from 'express';
import {
  runWorkflowController,
  createWorkflowController,
  listWorkflowsController,
  getWorkflowController,
  updateWorkflowController,
  deleteWorkflowController,
} from '../controllers/workflow.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);

router.post('/run', runWorkflowController);
router.post('/', createWorkflowController);
router.get('/', listWorkflowsController);
router.get('/:id', getWorkflowController);
router.patch('/:id', updateWorkflowController);
router.delete('/:id', deleteWorkflowController);

export default router;
