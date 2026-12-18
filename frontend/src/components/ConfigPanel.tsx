import type { Node } from '@xyflow/react';
import { useState } from 'react';
import { NodeIcon } from './icons/NodeIcon';
import type { NodeDefinition } from '../types/catalog';

interface ConfigPanelProps {
    node: Node;
    catalogNodes: NodeDefinition[];
    onClose: () => void;
    onUpdateLabel: (id: string, newLabel: string) => void;
    onUpdateParams: (id: string, key: string, value: any) => void;
    onDeleteNode: (id: string) => void;
}

export function ConfigPanel({ node, catalogNodes, onClose, onUpdateLabel, onUpdateParams, onDeleteNode }: ConfigPanelProps) {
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

    const result = nodeData?.executionResult;
    const [activeTab, setActiveTab] = useState<'output' | 'params'>(result ? 'output' : 'params');
    const definition = catalogNodes.find((n) => n.type === nodeData?.nodeType);
    const isEditFields = nodeData?.nodeType === 'edit-fields';
    const isInput = nodeData?.nodeType === 'input';
    
    // For both edit-fields and input nodes, use dynamic field list
    const useFieldList = isEditFields || isInput;
    const [fields, setFields] = useState<Array<{ id: string; name: string, value: string }>>(
        useFieldList 
            ? ((nodeData?.params?.fields as Array<{ id?: string; name: string, value: string }>) || []).map(f => ({
                id: f.id || crypto.randomUUID(),
                name: f.name,
                value: f.value
            }))
            : []
    );

    const updateFields = (newFields: Array<{ id: string; name: string, value: string }>) => {
        setFields(newFields);
        onUpdateParams(node.id, 'fields', newFields);
    };

    const addField = () => {
        const newField = { id: crypto.randomUUID(), name: '', value: '' };
        updateFields([...fields, newField]);
    };

    const removeField = (fieldId: string) => {
        updateFields(fields.filter((f) => f.id !== fieldId));
    };

    const updateFieldName = (fieldId: string, name: string) => {
        updateFields(fields.map((f) => f.id === fieldId ? { ...f, name } : f));
    };

    const updateFieldValue = (fieldId: string, value: string) => {
        updateFields(fields.map((f) => f.id === fieldId ? { ...f, value } : f));
    };



    return (
        <aside className="w-96 h-full bg-[var(--color-surface)] border-l border-[var(--color-border)] flex flex-col shrink-0 z-10">
            {/* Header */}
            <div className="flex items-center justify-between h-16 px-4 border-b border-[var(--color-border-subtle)] bg-[var(--color-surface)]">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[var(--color-primary-light)] border border-[var(--color-primary-border)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
                        <NodeIcon icon={nodeData?.icon} nodeType={nodeData?.nodeType} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                        <h2 className="font-semibold text-slate-900 text-sm truncate">{nodeData?.label || 'Node'}</h2>
                        <span className="text-xs text-slate-500 font-mono truncate block">{node.id}</span>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="text-slate-400 hover:text-slate-600 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200 bg-slate-50/50 px-4">
                <button
                    onClick={() => setActiveTab('output')}
                    className={`pb-2 px-3 border-b-2 transition-colors cursor-pointer ${activeTab === 'output'
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-slate-400 hover:text-slate-600'
                        }`}
                >
                    Output
                </button>
                <button
                    onClick={() => setActiveTab('params')}
                    className={`pb-2 px-3 border-b-2 transition-colors cursor-pointer ${activeTab === 'params'
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-slate-400 hover:text-slate-600'
                        }`}
                >
                    Parameters
                </button>
            </div>

            {/* Tab 1: Execution Output */}
            {activeTab === 'output' && (
                <div className="space-y-4">
                    {result ? (
                        <>
                            {/* Status Banner */}
                            <div className={`p-3 rounded-lg border text-sm flex items-center justify-between ${result.status === 'SUCCESS'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-red-50 border-red-200 text-red-800'
                                }`}>
                                <div className="flex items-center gap-2 font-medium">
                                    <span className="flex items-center gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-current"></span>
                                        {result.status === 'SUCCESS' ? 'Executed' : 'Failed'}
                                    </span>
                                </div>
                                {result.durationMs !== undefined && (
                                    <span className="font-mono text-xs text-slate-500">{result.durationMs}ms</span>
                                )}
                            </div>

                            {/* Text Output */}
                            {result.output?.text && (
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-slate-600 uppercase tracking-wider">Output</label>
                                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 leading-relaxed max-h-64 overflow-y-auto whitespace-pre-wrap select-text font-sans">
                                        {result.output.text}
                                    </div>
                                </div>
                            )}

                            {/* Prompt Used */}
                            {result.output?.promptUsed && (
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Resolved Prompt</label>
                                    <div className="p-3 bg-slate-100 rounded-lg text-xs text-slate-600 font-mono whitespace-pre-wrap max-h-32 overflow-y-auto select-text">
                                        {result.output.promptUsed}
                                    </div>
                                </div>
                            )}

                            {/* Raw JSON */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Raw JSON</label>
                                <pre className="p-3 bg-slate-900 text-slate-200 rounded-lg text-xs font-mono overflow-x-auto max-h-48 select-text">
                                    {JSON.stringify(result.output, null, 2)}
                                </pre>
                            </div>
                        </>
                    ) : (
                        <div className="p-8 text-center text-slate-500 text-xs bg-slate-50 rounded-lg border border-dashed border-slate-200 space-y-2">
                            <svg className="w-6 h-6 text-blue-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            <span>No execution data yet. Click <strong>RUN</strong> to execute this node and view its output here.</span>
                        </div>
                    )}
                </div>
            )}

            {/* Tab 2: Parameters */}
            {activeTab === 'params' && (
                <div className="p-5 flex-1 flex flex-col space-y-5 overflow-y-auto">
                    {/* Label / Name */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-slate-600">Name</label>
                        <input
                            type="text"
                            value={nodeData?.label || ''}
                            onChange={(e) => onUpdateLabel(node.id, e.target.value)}
                            onKeyDown={(e) => e.stopPropagation()}
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white transition-colors"
                        />
                    </div>
                    {useFieldList ? (
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <label className="text-xs font-medium text-slate-600">
                                    {isEditFields ? 'Output Fields' : 'Input Fields'}
                                </label>
                            </div>
                            {fields.map((field) => (
                                <div key={field.id} className="flex items-center gap-2 p-2 bg-slate-50/50 rounded-lg border border-slate-100">
                                    <input
                                        type="text"
                                        placeholder="Field name"
                                        value={field.name}
                                        onChange={(e) => updateFieldName(field.id, e.target.value)}
                                        onKeyDown={(e) => e.stopPropagation()}
                                        className="w-24 min-w-0 px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                        aria-label="Field name"
                                    />
                                    <input
                                        type="text"
                                        placeholder={isEditFields ? "Value (supports {{$json.field}})" : "Value"}
                                        value={field.value}
                                        onChange={(e) => updateFieldValue(field.id, e.target.value)}
                                        onKeyDown={(e) => e.stopPropagation()}
                                        className="flex-1 min-w-0 px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                        aria-label={isEditFields ? "Field value (supports expressions)" : "Field value"}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeField(field.id)}
                                        onKeyDown={(e) => e.stopPropagation()}
                                        className="p-1.5 text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 hover:border-red-300 rounded-lg transition-colors flex items-center justify-center shrink-0"
                                        title="Remove field"
                                        aria-label="Remove field"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            ))}
                            {fields.length === 0 && (
                                <p className="text-xs text-slate-400 italic py-2 text-center border border-dashed border-slate-200 rounded-lg">
                                    No fields defined. Click + Add Field to start.
                                </p>
                            )}
                            <button
                                type="button"
                                onClick={addField}
                                onKeyDown={(e) => e.stopPropagation()}
                                className="w-full text-sm font-medium text-blue-600 hover:text-blue-700 px-3 py-2 border border-blue-200 bg-blue-50 rounded-lg transition-colors"
                            >
                                + Add Field
                            </button>
                        </div>
                    ) : (
                        definition?.fields?.map((field) => (
                            <div key={field.key} className="space-y-1.5">
                                <label className="text-xs font-medium text-slate-600">{field.label}</label>
                                {field.type === 'textarea' ? (
                                    <textarea
                                        rows={3}
                                        placeholder={field.placeholder || ''}
                                        value={nodeData?.params?.[field.key] ?? ''}
                                        onChange={(e) => onUpdateParams(node.id, field.key, e.target.value)}
                                        onKeyDown={(e) => e.stopPropagation()}
                                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white transition-colors"
                                    />
                                ) : (
                                    <input
                                        type={field.type === 'number' ? 'number' : 'text'}
                                        placeholder={field.placeholder || ''}
                                        value={nodeData?.params?.[field.key] ?? ''}
                                        onChange={(e) => onUpdateParams(node.id, field.key, e.target.value)}
                                        onKeyDown={(e) => e.stopPropagation()}
                                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white transition-colors"
                                    />
                                )}
                            </div>
                        ))
                    )}

                    {/* Danger Zone */}
                    <div className="mt-auto pt-4 border-t border-[var(--color-border-subtle)]">
                        <button
                            onClick={() => onDeleteNode(node.id)}
                            className="w-full py-2 px-3 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            <span>Delete Node</span>
                        </button>
                    </div>
                </div>
            )}
        </aside>
    );
}
