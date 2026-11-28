import { API_BASE_URL } from '../config/api';
import type { NodeCategory, NodeDefinition, ApiResponse } from '../types/catalog';

export async function fetchCategories(): Promise<NodeCategory[]> {
  const response = await fetch(`${API_BASE_URL}/api/categories`);
  if (!response.ok) {
    throw new Error(`Failed to fetch categories: ${response.statusText}`);
  }
  const result: ApiResponse<NodeCategory[]> = await response.json();
  if (!result.success) {
    throw new Error(result.error || 'Failed to fetch categories');
  }
  return result.data;
}

export async function fetchNodes(categorySlug?: string): Promise<NodeDefinition[]> {
  const url = categorySlug 
    ? `${API_BASE_URL}/api/nodes?category=${encodeURIComponent(categorySlug)}`
    : `${API_BASE_URL}/api/nodes`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch nodes: ${response.statusText}`);
  }
  const result: ApiResponse<NodeDefinition[]> = await response.json();
  if (!result.success) {
    throw new Error(result.error || 'Failed to fetch nodes');
  }
  return result.data;
}

export async function fetchNodeByType(type: string): Promise<NodeDefinition> {
  const response = await fetch(`${API_BASE_URL}/api/nodes/${encodeURIComponent(type)}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch node ${type}: ${response.statusText}`);
  }
  const result: ApiResponse<NodeDefinition> = await response.json();
  if (!result.success) {
    throw new Error(result.error || `Node ${type} not found`);
  }
  return result.data;
}