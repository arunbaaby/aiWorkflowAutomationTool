import type { Request, Response } from 'express';
import { getAllCategories, getAllNodes, getNodeByType, getAllTriggerMechanisms } from '../services/catalog.service.js';

export async function getCategoriesController(req: Request, res: Response) {
  try {
    const categories = await getAllCategories();
    return res.json({ success: true, data: categories });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch categories',
    });
  }
}

export async function getNodesController(req: Request, res: Response) {
  try {
    const category = req.query.category as string | undefined;
    const nodes = await getAllNodes(category);
    return res.json({ success: true, data: nodes });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch nodes',
    });
  }
}

export async function getNodeByTypeController(req: Request, res: Response) {
  try {
    const {type} = req.params;
    
    if (!type || typeof type !== 'string' ) {
      return res.status(400).json({
        success: false,
        error: 'Node type parameter is required',
      });
    }

    const node = await getNodeByType(type);

    if (!node) {
      return res.status(404).json({
        success: false,
        error: `Node with type '${type}' not found`,
      });
    }

    return res.json({ success: true, data: node });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch node',
    });
  }
}

export async function getTriggerMechanismsController(req: Request, res: Response) {
  try {
    const mechanisms = await getAllTriggerMechanisms();
    return res.json({ success: true, data: mechanisms });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch trigger mechanisms',
    });
  }
}