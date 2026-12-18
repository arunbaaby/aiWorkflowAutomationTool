import { Router } from "express";
import {
  getCategoriesController,
  getNodesController,
  getNodeByTypeController,
  getTriggerMechanismsController,
} from "../controllers/catalog.controller.js";

const router = Router();

router.get('/categories', getCategoriesController);
router.get('/trigger-mechanisms', getTriggerMechanismsController);
router.get('/nodes', getNodesController);
router.get('/nodes/:type', getNodeByTypeController);

export default router;
