import { Handle, Position, useReactFlow, type Node, type NodeProps } from '@xyflow/react';
import { CloseIcon, PlusIcon } from './Icons';
import { NodeIcon } from './icons/NodeIcon';
import type { WorkflowNodeData } from '../utils/createWorkflowNode';

interface ExecutionResult {
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  output?: any;
  error?: string;
  durationMs?: number;
}

type CustomWorkflowNodeData = WorkflowNodeData & {
  executionResult?: ExecutionResult;
};

function ExecutionBadge({ result }: { result?: ExecutionResult }) {
  if (!result) return null;

  if (result.status === 'SUCCESS') {
    return (
      <div className="flex items-center gap-1.5 mt-2.5 pt-2 border-t border-[var(--color-border-subtle)] text-[11px] text-[var(--color-success)] font-medium select-none">
        <span className="w-2 h-2 rounded-full bg-[var(--color-success)]" />
        <span>Success</span>
        {result.durationMs !== undefined && (
          <span className="text-[var(--color-text-secondary)] font-mono text-[10px] ml-auto">
            {result.durationMs}ms
          </span>
        )}
      </div>
    );
  }

  if (result.status === 'FAILED') {
    return (
      <div className="flex items-center gap-1.5 mt-2.5 pt-2 border-t border-[var(--color-border-subtle)] text-[11px] text-[var(--color-error)] font-medium select-none">
        <span className="w-2 h-2 rounded-full bg-[var(--color-error)]" />
        <span>Failed</span>
        {result.error && (
          <span
            className="text-[var(--color-text-secondary)] text-[10px] truncate max-w-[120px] ml-auto"
            title={result.error}
          >
            {result.error}
          </span>
        )}
      </div>
    );
  }

  return null;
}

function AddNextButton({
  nodeId,
  onAddNextNode,
}: {
  nodeId: string;
  onAddNextNode?: (id: string) => void;
}) {
  if (!onAddNextNode) return null;
  return (
    <div className="absolute -right-8 top-1/2 -translate-y-1/2">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onAddNextNode(nodeId);
        }}
        title="Add next step"
        className="nodrag nopan w-5 h-5 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-primary-light)] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
      >
        <PlusIcon className="w-3 h-3" />
      </button>
    </div>
  );
}

export function WorkflowNode({
  id,
  data,
  selected,
}: NodeProps<Node<CustomWorkflowNodeData>>) {
  const { deleteElements } = useReactFlow();

  const onDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteElements({ nodes: [{ id }] });
  };

  const subtitle =
    data.operation?.replace(/_/g, ' ') ||
    data.appSlug ||
    (data.isTrigger ? 'Trigger' : 'Step');

  return (
    <div
      className={`bg-[var(--color-surface)] rounded-2xl p-3.5 min-w-[200px] max-w-[240px] relative transition-all select-none border ${
        selected
          ? 'border-[var(--color-primary)] ring-2 ring-[var(--color-primary-light)] shadow-md'
          : 'border-[var(--color-border)] shadow-xs hover:shadow-sm'
      }`}
    >
      {/* Target handle on left (omitted for triggers) */}
      {!data.isTrigger && (
        <Handle
          type="target"
          position={Position.Left}
          className="!w-2.5 !h-2.5 !bg-[var(--color-surface)] !border-2 !border-[var(--color-primary)] !rounded-full"
        />
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[var(--color-primary-light)] border border-[var(--color-primary-border)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
            <NodeIcon icon={data.icon} nodeType={data.nodeType} className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[var(--color-text-primary)] truncate">
              {data.label}
            </div>
            <div className="text-[10px] text-[var(--color-text-secondary)] capitalize truncate">
              {subtitle}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onDelete}
          className="nodrag nopan text-[var(--color-text-secondary)] hover:text-[var(--color-error)] hover:bg-[var(--color-error-bg)] rounded w-5 h-5 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          title="Delete node"
        >
          <CloseIcon className="w-3.5 h-3.5" />
        </button>
      </div>

      <ExecutionBadge result={data.executionResult} />

      {/* Source handle directly on node root + contextual + button beside it */}
      <Handle
        type="source"
        position={Position.Right}
        className="!w-2.5 !h-2.5 !bg-[var(--color-surface)] !border-2 !border-[var(--color-primary)] !rounded-full"
      />
      <AddNextButton nodeId={id} onAddNextNode={data.onAddNextNode} />
    </div>
  );
}
