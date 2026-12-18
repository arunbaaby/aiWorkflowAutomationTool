import type { Response } from 'express';
import {
  executeWorkflow,
  normalizeWorkflow,
  validateWorkflowGraph,
  createWorkflow,
  listUserWorkflows,
  getUserWorkflowById,
  updateUserWorkflow,
  deleteUserWorkflow,
} from '../services/workflow.service.js';
import { topologicalSort } from '../engine/topologicalSort.js';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js';

export async function runWorkflowController(req: AuthenticatedRequest, res: Response) {
  try {
    const { nodes = [], edges = [], workflowId } = req.body;

    if (workflowId && req.user) {      const owned = await getUserWorkflowById(req.user.id, String(workflowId));
      if (!owned) {
        return res.status(404).json({
          success: false,
          error: 'Workflow not found or access denied',
        });
      }
    }

    if (!Array.isArray(nodes) || nodes.length <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Workflow must contain at least one node to execute.',
      });
    }

    await validateWorkflowGraph(nodes, { requireTrigger: true, requireActive: true });

    const { nodes: canonicalNodes, edges: canonicalEdges } = normalizeWorkflow(nodes, edges);
    const executionOrder = topologicalSort(canonicalNodes, canonicalEdges);
    const executionResults = await executeWorkflow(canonicalNodes, canonicalEdges, executionOrder);

    return res.json({
      success: true,
      executionOrder: executionResults.executionOrder,
      results: executionResults.results,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      error: error.message || 'Failed to execute workflow',
    });
  }
}

export async function createWorkflowController(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const { name = 'Untitled Workflow', description, nodes = [], edges = [] } = req.body;
    if (typeof name !== 'string') {
      return res.status(400).json({ success: false, error: 'Invalid workflow name' });
    }
    if (!Array.isArray(nodes) || !Array.isArray(edges)) {
      return res.status(400).json({ success: false, error: 'Nodes and edges must be arrays' });
    }

    const workflow = await createWorkflow(req.user.id, { name, description, nodes, edges });
    return res.status(201).json({ success: true, data: workflow });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message || 'Failed to create workflow' });
  }
}

export async function listWorkflowsController(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });
    const workflows = await listUserWorkflows(req.user.id);
    return res.json({ success: true, data: workflows });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message || 'Failed to list workflows' });
  }
}

export async function getWorkflowController(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });
    const id = String(req.params.id || '');
    const workflow = await getUserWorkflowById(req.user.id, id);
    if (!workflow) {
      return res.status(404).json({ success: false, error: 'Workflow not found' });
    }
    return res.json({ success: true, data: workflow });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message || 'Failed to fetch workflow' });
  }
}

export async function updateWorkflowController(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });
    const id = String(req.params.id || '');
    const { name, description, nodes, edges } = req.body;

    if (nodes !== undefined && !Array.isArray(nodes)) {
      return res.status(400).json({ success: false, error: 'Nodes must be an array' });
    }
    if (edges !== undefined && !Array.isArray(edges)) {
      return res.status(400).json({ success: false, error: 'Edges must be an array' });
    }

    if (Array.isArray(nodes) && nodes.length > 0) {
      await validateWorkflowGraph(nodes, { requireTrigger: false, requireActive: false });
    }

    const updated = await updateUserWorkflow(req.user.id, id, { name, description, nodes, edges });
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Workflow not found' });
    }
    return res.json({ success: true, data: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message || 'Failed to update workflow' });
  }
}

export async function deleteWorkflowController(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });
    const id = String(req.params.id || '');
    const deleted = await deleteUserWorkflow(req.user.id, id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Workflow not found' });
    }
    return res.json({ success: true });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message || 'Failed to delete workflow' });
  }
}
