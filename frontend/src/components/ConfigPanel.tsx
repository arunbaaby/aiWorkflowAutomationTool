import type { Node } from '@xyflow/react';
import { useState } from 'react';

interface ConfigPanelProps {
    node: Node;
    onClose: () => void;
    onUpdateLabel: (id: string, newLabel: string) => void;
    onDeleteNode: (id: string) => void;
}

export function ConfigPanel({ node, onClose, onUpdateLabel, onDeleteNode }: ConfigPanelProps) {
    const nodeData = node.data as {
        label?: string;
        icon?: string;
        nodeType?: string;
        params?: Record<string, any>;
        executionResult?: {
            status: 'SUCCESS' | 'FAILED' | 'PENDING';
            output?: any;
            error?: string;
            durationMs?: number;
        };
    };

    const [activeTab, setActiveTab] = useState<'output' | 'params'>('output');
    const result = nodeData?.executionResult;

    return (
        <aside className="absolute top-4 right-4 z-20 w-96 max-h-[calc(100vh-2rem)] bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-200/90 p-5 flex flex-col gap-4 animate-in fade-in slide-in-from-right duration-200 overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{nodeData?.icon || '⚙️'}</span>
                    <div>
                        <div className="flex items-center gap-1.5">
                            <h3 className="font-bold text-slate-800 text-sm">{nodeData?.label || 'Node'}</h3>
                            <span className="text-[10px] uppercase font-semibold tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                {nodeData?.nodeType || 'node'}
                            </span>
                        </div>
                        <span className="text-[11px] text-slate-400 font-mono">{node.id}</span>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="text-slate-400 hover:text-slate-600 w-7 h-7 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
                >
                    ✕
                </button>
            </div>

            {/* n8n-style Tabs */}
            <div className="flex border-b border-slate-100 text-xs font-semibold">
                <button
                    onClick={() => setActiveTab('output')}
                    className={`pb-2 px-3 border-b-2 transition-colors cursor-pointer ${
                        activeTab === 'output'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-slate-400 hover:text-slate-600'
                    }`}
                >
                    Output Result {result && '✓'}
                </button>
                <button
                    onClick={() => setActiveTab('params')}
                    className={`pb-2 px-3 border-b-2 transition-colors cursor-pointer ${
                        activeTab === 'params'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-slate-400 hover:text-slate-600'
                    }`}
                >
                    Parameters
                </button>
            </div>

            {/* Tab 1: Execution Output (n8n Inspector) */}
            {activeTab === 'output' && (
                <div className="flex flex-col gap-3">
                    {result ? (
                        <>
                            {/* Status Banner */}
                            <div className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${
                                result.status === 'SUCCESS'
                                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800'
                                    : 'bg-red-50/70 border-red-200 text-red-800'
                            }`}>
                                <div className="flex items-center gap-2 font-semibold">
                                    <span>{result.status === 'SUCCESS' ? '✓ Executed' : '✕ Failed'}</span>
                                </div>
                                {result.durationMs !== undefined && (
                                    <span className="font-mono text-[11px] text-slate-500">{result.durationMs}ms</span>
                                )}
                            </div>

                            {/* Text / AI Output Display */}
                            {result.output?.text && (
                                <div className="flex flex-col gap-1">
                                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                                        Generated Text:
                                    </label>
                                    <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-800 leading-relaxed max-h-48 overflow-y-auto whitespace-pre-wrap select-text font-sans">
                                        {result.output.text}
                                    </div>
                                </div>
                            )}

                            {/* Prompt Used */}
                            {result.output?.promptUsed && (
                                <div className="flex flex-col gap-1">
                                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                        Resolved Prompt (with Wire Context):
                                    </label>
                                    <div className="p-2.5 bg-slate-100 rounded-lg text-[11px] text-slate-600 font-mono whitespace-pre-wrap max-h-28 overflow-y-auto select-text">
                                        {result.output.promptUsed}
                                    </div>
                                </div>
                            )}

                            {/* Raw JSON viewer */}
                            <div className="flex flex-col gap-1 mt-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                    Raw JSON:
                                </label>
                                <pre className="p-2.5 bg-slate-900 text-slate-200 rounded-xl text-[10px] font-mono overflow-x-auto max-h-36 select-text">
                                    {JSON.stringify(result.output, null, 2)}
                                </pre>
                            </div>
                        </>
                    ) : (
                        <div className="p-6 text-center text-slate-400 text-xs bg-slate-50 rounded-xl border border-dashed border-slate-200">
                            <span className="text-xl block mb-1">⚡</span>
                            No execution data yet. Click <strong>RUN</strong> to execute this node and view its output here.
                        </div>
                    )}
                </div>
            )}

            {/* Tab 2: Settings Fields */}
            {activeTab === 'params' && (
                <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-600">Label / Name</label>
                        <input
                            type="text"
                            value={nodeData?.label || ''}
                            onChange={(e) => onUpdateLabel(node.id, e.target.value)}
                            onKeyDown={(e) => e.stopPropagation()}
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all nodrag"
                        />
                    </div>
                </div>
            )}

            {/* Delete Action */}
            <div className="pt-3 border-t border-slate-100 mt-auto">
                <button
                    onClick={() => onDeleteNode(node.id)}
                    className="w-full py-2 px-3 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                    🗑️ Delete Node
                </button>
            </div>
        </aside>
    );
}
