import { Router } from "express";
import { getCategoriesController, getNodeByTypeController, getNodesController } from "../controllers/catalog.controller.js";

const router = Router();

router.get('/categories', getCategoriesController);
router.get('/nodes', getNodesController);
router.get('/nodes/:type', getNodeByTypeController);


export default router;