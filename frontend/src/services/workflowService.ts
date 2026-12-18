import { API_BASE_URL } from '../config/api';
import type { SavedWorkflow, WorkflowSummary } from '../types/auth';
import type { ApiResponse } from '../types/catalog';

export async function listWorkflows(): Promise<WorkflowSummary[]> {
  const res = await fetch(`${API_BASE_URL}/api/workflows`, {
    credentials: 'include',
  });
  const data: ApiResponse<WorkflowSummary[]> = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to load workflows');
  }
  return data.data;
}

export async function createWorkflow(payload: {
  name: string;
  description?: string | null;
  nodes?: any[];
  edges?: any[];
}): Promise<SavedWorkflow> {
  const res = await fetch(`${API_BASE_URL}/api/workflows`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data: ApiResponse<SavedWorkflow> = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to create workflow');
  }
  return data.data;
}

export async function getWorkflow(id: string): Promise<SavedWorkflow> {
  const res = await fetch(`${API_BASE_URL}/api/workflows/${encodeURIComponent(id)}`, {
    credentials: 'include',
  });
  const data: ApiResponse<SavedWorkflow> = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to load workflow');
  }
  return data.data;
}

export async function updateWorkflow(
  id: string,
  payload: { name?: string; description?: string | null; nodes?: any[]; edges?: any[] }
): Promise<SavedWorkflow> {
  const res = await fetch(`${API_BASE_URL}/api/workflows/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data: ApiResponse<SavedWorkflow> = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to save workflow');
  }
  return data.data;
}

export async function deleteWorkflow(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/workflows/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to delete workflow');
  }
}

export async function runWorkflow(payload: {
  nodes: any[];
  edges: any[];
  workflowId?: string | null;
}) {
  const res = await fetch(`${API_BASE_URL}/api/workflows/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Workflow execution failed');
  }
  return data;
}
