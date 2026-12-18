import type { Node, XYPosition } from '@xyflow/react';
import type { NodeDefinition } from '../types/catalog';

export interface WorkflowNodeData extends Record<string, unknown> {
  label: string;
  icon: string;
  nodeType: string;
  appSlug: string | null;
  operation: string | null;
  isTrigger: boolean;
  triggerType: string | null;
  params: Record<string, any>;
  onAddNextNode?: (nodeId: string) => void;
}

export function createWorkflowNode(
  definition: NodeDefinition,
  position: XYPosition,
  id: string,
  overrides?: Partial<WorkflowNodeData>
): Node<WorkflowNodeData> {
  return {
    id,
    type: 'workflowNode',
    position,
    data: {
      label: definition.name,
      icon: definition.icon,
      nodeType: definition.type,
      appSlug: definition.appSlug ?? null,
      operation: definition.operation ?? null,
      isTrigger: definition.isTrigger,
      triggerType: definition.triggerType ?? null,
      params: { ...(definition.defaultParams || {}) },
      ...overrides,
    },
  };
}