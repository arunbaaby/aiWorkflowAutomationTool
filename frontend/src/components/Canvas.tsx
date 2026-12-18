import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
  type Connection,
  useNodesState,
  useEdgesState,
  useReactFlow,
  addEdge,
  MarkerType
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useCallback, useState, useRef, useEffect } from 'react';
import { WorkflowNode } from './WorkflowNode';
import { ConfigPanel } from './ConfigPanel';
import { NodeBrowserPanel } from './NodeBrowserPanel';
import { ZapIcon, PlusIcon, CloseIcon, AlertIcon } from './Icons';
import { fetchNodes } from '../services/catalogService';
import { getWorkflow, updateWorkflow, runWorkflow } from '../services/workflowService';
import type { NodeDefinition } from '../types/catalog';
import { createWorkflowNode } from '../utils/createWorkflowNode';

const nodeTypes = {
  workflowNode: WorkflowNode,
};

// Initial nodes preloaded to match the screenshot layout
const initialNodes: Node[] = [];

// Initial edges matching the screenshot connections and labels
const initialEdges: Edge[] = [];

let idCounter = 1;
const getId = () => `node_${idCounter++}`;

interface CanvasProps {
  workflowId: string;
  workflowName: string;
  onWorkflowLoaded?: (name: string) => void;
  onDirtyChange?: (dirty: boolean) => void;
  onSavingChange?: (saving: boolean) => void;
  onRegisterSave?: (fn: () => void) => void;
  onRegisterRun?: (fn: () => void) => void;
  onRunningChange?: (isRunning: boolean) => void;
  onCanRunChange?: (canRun: boolean) => void;
}

export function Canvas({
  workflowId,
  workflowName,
  onWorkflowLoaded,
  onDirtyChange,
  onSavingChange,
  onRegisterSave,
  onRegisterRun,
  onRunningChange,
  onCanRunChange,
}: CanvasProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);


  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [rightPanelMode, setRightPanelMode] = useState<'closed' | 'browser' | 'config'>('closed');
  const [sourceNodeId, setSourceNodeId] = useState<string | null>(null);
  const [catalogNodes, setCatalogNodes] = useState<NodeDefinition[]>([]);
  const [dropError, setDropError] = useState<string | null>(null);

  useEffect(() => {
    fetchNodes()
      .then(setCatalogNodes)
      .catch((err) => console.error('Failed to load catalog nodes:', err));
  }, []);

  useEffect(() => {
    if (!dropError) return;
    const timer = setTimeout(() => setDropError(null), 4000);
    return () => clearTimeout(timer);
  }, [dropError]);

  const containerRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, getViewport, setViewport } = useReactFlow();

  const handleOpenAddNextNode = useCallback((nodeId: string) => {
    setSourceNodeId(nodeId);
    setSelectedNode(null);
    setRightPanelMode('browser');
  }, []);

  const onWorkflowLoadedRef = useRef(onWorkflowLoaded);
  const onDirtyChangeRef = useRef(onDirtyChange);
  useEffect(() => {
    onWorkflowLoadedRef.current = onWorkflowLoaded;
    onDirtyChangeRef.current = onDirtyChange;
  }, [onWorkflowLoaded, onDirtyChange]);

  // Load saved workflow from PostgreSQL
  useEffect(() => {
    let active = true;
    getWorkflow(workflowId)
      .then((wf) => {
        if (!active) return;
        const restoredNodes: Node[] = (wf.nodes || []).map((n: any) => ({
          ...n,
          data: {
            ...(n.data || {}),
            onAddNextNode: handleOpenAddNextNode,
          },
        }));

        // Ensure idCounter never collides with restored node IDs
        for (const n of restoredNodes) {
          const match = /^node_(\d+)$/.exec(n.id);
          if (match && Number(match[1]) >= idCounter) {
            idCounter = Number(match[1]) + 1;
          }
        }

        setNodes(restoredNodes);
        setEdges(wf.edges || []);
        setSelectedNode(null);
        onWorkflowLoadedRef.current?.(wf.name);
        onDirtyChangeRef.current?.(false);
      })
      .catch((err) => console.error('Failed to load workflow:', err));

    return () => {
      active = false;
    };
  }, [workflowId, setNodes, setEdges, handleOpenAddNextNode]);

  const getCanvasCenterPosition = useCallback(() => {
    if (!containerRef.current) {
      return { x: 250, y: 200 };
    }
    const bounds = containerRef.current.getBoundingClientRect();
    return screenToFlowPosition({
      x: bounds.left + bounds.width / 2,
      y: bounds.top + bounds.height / 2,
    });
  }, [screenToFlowPosition]);

  const handleSelectNode = useCallback(
    (nodeDef: NodeDefinition) => {
      let position: { x: number; y: number };

      if (sourceNodeId) {
        const sourceNode = nodes.find((n) => n.id === sourceNodeId);
        const outgoingCount = edges.filter((e) => e.source === sourceNodeId).length;
        position = sourceNode
          ? {
            x: sourceNode.position.x + 300,
            y: sourceNode.position.y + outgoingCount * 140,
          }
          : getCanvasCenterPosition();
      } else {
        position = getCanvasCenterPosition();
      }

      const newNode = createWorkflowNode(nodeDef, position, getId(), {
        onAddNextNode: handleOpenAddNextNode,
      });

      setNodes((nds) => [...nds, newNode]);

      if (sourceNodeId) {
        setEdges((eds) =>
          addEdge(
            {
              source: sourceNodeId,
              target: newNode.id,
              sourceHandle: null,
              targetHandle: null,
              animated: true,
              markerEnd: { type: MarkerType.ArrowClosed },
            },
            eds
          )
        );
      }

      setSelectedNode(newNode);
      setSourceNodeId(null);
      setRightPanelMode('config');
      onDirtyChange?.(true);

      // Pan viewport only if the new node falls outside the unobstructed canvas area (accounting for ConfigPanel)
      if (containerRef.current) {
        const bounds = containerRef.current.getBoundingClientRect();
        const { x: vpX, y: vpY, zoom } = getViewport();
        const NODE_WIDTH = 240;
        const NODE_HEIGHT = 110;
        const PANEL_RESERVED_RIGHT = 424; // w-96 (384px) + right-4 (16px) + 24px margin
        const PADDING = 32;

        const screenLeft = position.x * zoom + vpX;
        const screenRight = (position.x + NODE_WIDTH) * zoom + vpX;
        const screenTop = position.y * zoom + vpY;
        const screenBottom = (position.y + NODE_HEIGHT) * zoom + vpY;

        const safeLeft = PADDING;
        const safeRight = Math.max(safeLeft + NODE_WIDTH * zoom, bounds.width - PANEL_RESERVED_RIGHT);
        const safeTop = PADDING;
        const safeBottom = Math.max(safeTop + NODE_HEIGHT * zoom, bounds.height - PADDING);

        let dx = 0;
        let dy = 0;

        if (screenRight > safeRight) {
          dx = safeRight - screenRight;
        } else if (screenLeft < safeLeft) {
          dx = safeLeft - screenLeft;
        }

        if (screenBottom > safeBottom) {
          dy = safeBottom - screenBottom;
        } else if (screenTop < safeTop) {
          dy = safeTop - screenTop;
        }

        if (dx !== 0 || dy !== 0) {
          setViewport({ x: vpX + dx, y: vpY + dy, zoom }, { duration: 250 });
        }
      }
    },
    [sourceNodeId, nodes, edges, getCanvasCenterPosition, setNodes, setEdges, handleOpenAddNextNode, getViewport, setViewport]
  );
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow/type');
      const label = event.dataTransfer.getData('application/reactflow/label');
      const icon = event.dataTransfer.getData('application/reactflow/icon');

      if (!type || !label) {
        return;
      }

      const matchedNode = catalogNodes.find((n) => n.type === type);
      if (!matchedNode) {
        return;
      }

      if (nodes.length === 0 && !matchedNode.isTrigger) {
        setDropError('A workflow must start with a trigger. Please add a trigger first.');
        return;
      }

      setDropError(null);

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode = createWorkflowNode(matchedNode, position, getId(), {
        label: label || matchedNode.name,
        icon: icon || matchedNode.icon,
        onAddNextNode: handleOpenAddNextNode,
      });

      setNodes((nds) => nds.concat(newNode));
      onDirtyChange?.(true);
    },
    [screenToFlowPosition, setNodes, nodes.length, catalogNodes]
  );

  const onConnect = useCallback(
    (connection: Connection) =>
      setEdges((currentEdges) =>
        addEdge(
          {
            ...connection,
            animated: true,
            style: { stroke: '#60a5fa', strokeWidth: 2 },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: '#60a5fa',
              width: 14,
              height: 14,
            },
          },
          currentEdges
        )
      ),
    [setEdges]
  );

  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
    setRightPanelMode('config');
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
    setRightPanelMode('closed');
  }, []);

  const onUpdateLabel = useCallback(
    (id: string, newLabel: string) => {
      setNodes((currentNodes: Node[]) =>
        currentNodes.map((node: Node) =>
          node.id === id ? { ...node, data: { ...node.data, label: newLabel } } : node
        )
      );
      setSelectedNode((prev) =>
        prev && prev.id === id ? { ...prev, data: { ...prev.data, label: newLabel } } : prev
      );
      onDirtyChange?.(true);
    },
    [setNodes]
  );

  // const updateParams = useCallback(
  //   (id: string, key: string, value: any) => {
  //     setNodes((currentNodes: Node[]) =>
  //       currentNodes.map((node: Node) => {
  //         if (node.id === id) {
  //           const currentParams = (node.data?.params as Record<string, any>) || {};
  //           const updatedParams = { ...currentParams, [key]: value };
  //           return {
  //             ...node,
  //             data: {
  //               ...node.data,
  //               params: updatedParams,
  //             },
  //           };
  //         }
  //         return node;
  //       })
  //     );

  //     setSelectedNode((prev) =>
  //       prev && prev.id === id
  //         ? {
  //           ...prev,
  //           data: {
  //             ...prev.data,
  //             params: {
  //               ...((prev.data?.params as Record<string, any>) || {}),
  //               [key]: value,
  //             },
  //           },
  //         }
  //         : prev
  //     );
  //   },
  //   [setNodes]
  // );

  const onUpdateParams = useCallback(
    (id: string, key: string, value: any) => {
      setNodes((currentNodes: Node[]) =>
        currentNodes.map((node: Node) => {
          if (node.id === id) {
            const currentParams = (node.data?.params as Record<string, any>) || {};
            return {
              ...node,
              data: {
                ...node.data,
                params: { ...currentParams, [key]: value },
              },
            };
          }
          return node;
        })
      );

      setSelectedNode((prev) =>
        prev && prev.id === id
          ? {
              ...prev,
              data: {
                ...prev.data,
                params: {
                  ...((prev.data?.params as Record<string, any>) || {}),
                  [key]: value,
                },
              },
            }
          : prev
      );
      onDirtyChange?.(true);
    },
    [setNodes]
  );

  const onDeleteNode = useCallback(
    (id: string) => {
      setNodes((currentNodes: Node[]) => currentNodes.filter((node: Node) => node.id !== id));
      setEdges((currentEdges) =>
        currentEdges.filter((edge) => edge.source !== id && edge.target !== id)
      );
      setSelectedNode(null);
    },
    [setNodes, setEdges]
  );

  const handleRunWorkflow = async () => {
    setIsRunning(true);
    // Clear previous execution results on nodes
    setNodes((nds) =>
      nds.map((n) => ({
        ...n,
        data: { ...n.data, executionResult: undefined },
      }))
    );

    try {
      const data = await runWorkflow({
        nodes,
        edges,
        workflowId,
      });

      console.log("Workflow execution response:", data);

      // Attach execution results to nodes
      if (data.results) {
        setNodes((currentNodes) =>
          currentNodes.map((node) => ({
            ...node,
            data: {
              ...node.data,
              executionResult: data.results[node.id],
            },
          }))
        );

        setSelectedNode((prev) =>
          prev && data.results[prev.id]
            ? {
              ...prev,
              data: {
                ...prev.data,
                executionResult: data.results[prev.id],
              },
            }
            : prev
        );
      }
    } catch (error) {
      console.error("Network or server error while running workflow:", error);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSaveWorkflow = async () => {
    try {
      onSavingChange?.(true);
      const serializableNodes = nodes.map((n) => {
        const { onAddNextNode: _fn, executionResult: _res, ...restData } = (n.data || {}) as Record<string, any>;
        return {
          ...n,
          data: restData,
        };
      });
      await updateWorkflow(workflowId, {
        name: workflowName,
        nodes: serializableNodes,
        edges,
      });
      onDirtyChange?.(false);
    } catch (error) {
      console.error("Failed to save workflow:", error);
    } finally {
      onSavingChange?.(false);
    }
  };

  useEffect(() => {
    onRegisterSave?.(handleSaveWorkflow);
  });

  useEffect(() => {
    onRegisterRun?.(handleRunWorkflow);
  });

  useEffect(() => {
    onRunningChange?.(isRunning);
  }, [isRunning, onRunningChange]);

  useEffect(() => {
    onCanRunChange?.(nodes.length > 0);
  }, [nodes.length, onCanRunChange]);

  return (
    <main className="flex-grow flex relative bg-[var(--color-background)] overflow-hidden">
      <div ref={containerRef} className="flex-1 relative h-full overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDragOver={onDragOver}
        onDrop={onDrop}
        fitView
        attributionPosition="top-right"
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
      >
        <Background color="var(--color-canvas-dots)" gap={20} size={1.2} />
        <Controls
          className="!bg-white !shadow-md !border !border-slate-200 !rounded-xl overflow-hidden !left-6 !bottom-6"
          showInteractive={false}
        />
      </ReactFlow>

      {/* Drop Validation Banner */}
      {dropError && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-[var(--color-warning-bg)] border border-amber-300/80 text-[var(--color-warning)] px-4 py-2.5 rounded-xl shadow-sm flex items-center gap-2.5 text-xs font-medium">
          <AlertIcon className="w-4 h-4 shrink-0" />
          <span>{dropError}</span>
          <button
            type="button"
            onClick={() => setDropError(null)}
            className="text-amber-600 hover:text-amber-800 ml-1 cursor-pointer"
          >
            <CloseIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Canvas-level + button (when nodes exist and right panel is closed) */}
      {nodes.length > 0 && rightPanelMode === 'closed' && (
        <button
          type="button"
          onClick={() => {
            setSourceNodeId(null);
            setRightPanelMode('browser');
          }}
          title="Add node"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] shadow-sm flex items-center justify-center transition-colors cursor-pointer"
        >
          <PlusIcon className="w-5 h-5" />
        </button>
      )}

      {/* Empty Canvas Guided State */}
      {nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] shadow-sm rounded-2xl p-8 max-w-sm text-center flex flex-col items-center gap-4 pointer-events-auto">
            <div className="w-11 h-11 rounded-xl bg-[var(--color-primary-light)] border border-[var(--color-primary-border)] text-[var(--color-primary)] flex items-center justify-center">
              <ZapIcon className="w-5 h-5" />
            </div>
            <div className="flex flex-col gap-1.5">
              <h2 className="text-base font-semibold text-[var(--color-text-primary)] tracking-tight">
                Start building your workflow
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                Every automation begins with a starting step. Add a trigger to decide when and how your workflow runs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSourceNodeId(null);
                setRightPanelMode('browser');
              }}
              className="mt-1 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-sm transition-colors flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <PlusIcon className="w-4 h-4" />
              <span>Add first step</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Bottom-Center n8n-style Execute Workflow / RUN Button */}
      {nodes.length > 0 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 pointer-events-auto">
          <button
            type="button"
            onClick={handleRunWorkflow}
            disabled={isRunning}
            className={`font-bold text-xs tracking-wider px-6 py-2.5 rounded-xl shadow-lg transition-all flex items-center gap-2 ${
              isRunning
                ? 'bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] cursor-not-allowed'
                : 'bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white cursor-pointer active:scale-95'
            }`}
          >
            <ZapIcon className="w-3.5 h-3.5" />
            <span>{isRunning ? 'Running...' : 'Execute workflow'}</span>
          </button>
        </div>
      )}
      </div>

      {rightPanelMode === 'config' && selectedNode && (
        <ConfigPanel
          node={selectedNode}
          catalogNodes={catalogNodes}
          onUpdateLabel={onUpdateLabel}
          onUpdateParams={onUpdateParams}
          onDeleteNode={onDeleteNode}
          onClose={() => {
            setSelectedNode(null);
            setRightPanelMode('closed');
          }}
        />
      )}

      <NodeBrowserPanel
        isOpen={rightPanelMode === 'browser'}
        initialMode={nodes.length === 0 ? 'triggers' : 'next-step'}
        allNodes={catalogNodes}
        onClose={() => {
          setRightPanelMode('closed');
          setSourceNodeId(null);
        }}
        onSelectNode={handleSelectNode}
      />
    </main>
  );
}
