import type { CanonicalNode, CanonicalEdge } from '../types/workflow.types.js';
import { InputExecutor } from '../executors/input.executor.js';
import type { SingleNodeExecutionResult } from '../executors/executor.types.js';
import { GeminiExecutor } from '../executors/gemini.executor.js';
import { ManualTriggerExecutor } from '../executors/manual-trigger.executor.js';
import { EditFieldsExecutor } from '../executors/edit-fields.executor.js';
import { prisma } from '../db/prisma.js';
import type { Prisma } from '@prisma/client';

export function normalizeWorkflow(rawNodes: any[], rawEdges: any[]): {
    nodes: CanonicalNode[];
    edges: CanonicalEdge[];
} {
    const nodes: CanonicalNode[] = rawNodes.map((n) => ({
        id: n.id,
        type: (n.data?.nodeType || n.type || 'unknown').toLowerCase(),
        label: n.data?.label || n.id,
        appSlug: n.data?.appSlug ?? null,
        operation: n.data?.operation ?? null,
        params: (n.data?.params as Record<string, unknown>) || {},
    }));

    const edges: CanonicalEdge[] = rawEdges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle,
        targetHandle: e.targetHandle,
    }));

    return { nodes, edges };
};

export async function executeWorkflow(nodes: CanonicalNode[], edges: CanonicalEdge[], executionOrder: string[]) {
    const inputExecutor = new InputExecutor();
    const geminiExecutor = new GeminiExecutor();
    const manualTriggerExecutor = new ManualTriggerExecutor();
    const editFieldsExecutor = new EditFieldsExecutor();
    const context: Record<string, unknown> = {};
    const results: Record<string, SingleNodeExecutionResult> = {};

    for (const nodeId of executionOrder) {
        const node = nodes.find((n) => n.id === nodeId);
        if (!node) continue;
        const incomingEdges = edges.filter((edge) => edge.target === node.id);

        const nodeContext: Record<string, unknown> = {};
        for (const edge of incomingEdges) {
            if (context[edge.source] !== undefined) {
                nodeContext[edge.source] = context[edge.source];
            }
        }
        if (node.type === 'input') {
            const result = await inputExecutor.execute(node, nodeContext);
            results[node.id] = result;
            if (result.status === 'SUCCESS') {
                context[node.id] = result.output;
            }
        } else if (node.type === 'gemini') {
            const result = await geminiExecutor.execute(node, nodeContext);
            results[node.id] = result;
            if (result.status === 'SUCCESS') {
                context[node.id] = result.output;
            }
        } else if (node.type === 'manual-trigger') {
            const result = await manualTriggerExecutor.execute(node, nodeContext);
            results[node.id] = result;
            if (result.status === 'SUCCESS') {
                context[node.id] = result.output;
            }
        } else if (node.type === 'edit-fields') {
            const result = await editFieldsExecutor.execute(node, nodeContext);
            results[node.id] = result;
            if (result.status === 'SUCCESS') context[node.id] = result.output;
        }
    }

    return { executionOrder, results, context };
}

export async function createWorkflow(
    userId: string,
    data: { name: string; description?: string | null; nodes?: unknown[]; edges?: unknown[] }
) {
    return prisma.workflow.create({
        data: {
            userId,
            name: data.name.trim() || 'Untitled Workflow',
            description: data.description ?? null,
            nodes: (data.nodes ?? []) as Prisma.InputJsonValue,
            edges: (data.edges ?? []) as Prisma.InputJsonValue,
        },
    });
}

export async function listUserWorkflows(userId: string) {
    return prisma.workflow.findMany({
        where: { userId },
        orderBy: { updatedAt: 'desc' },
        select: {
            id: true,
            name: true,
            description: true,
            createdAt: true,
            updatedAt: true,
        },
    });
}

export async function getUserWorkflowById(userId: string, workflowId: string) {
    return prisma.workflow.findFirst({
        where: { id: workflowId, userId },
    });
}

export async function updateUserWorkflow(
    userId: string,
    workflowId: string,
    data: { name?: string; description?: string | null; nodes?: unknown[]; edges?: unknown[] }
) {
    const existing = await prisma.workflow.findFirst({
        where: { id: workflowId, userId },
    });
    if (!existing) return null;

    const updateData: Prisma.WorkflowUpdateInput = {};
    if (typeof data.name === 'string') updateData.name = data.name.trim() || existing.name;
    if (data.description !== undefined) updateData.description = data.description;
    if (Array.isArray(data.nodes)) updateData.nodes = data.nodes as Prisma.InputJsonValue;
    if (Array.isArray(data.edges)) updateData.edges = data.edges as Prisma.InputJsonValue;

    return prisma.workflow.update({
        where: { id: workflowId },
        data: updateData,
    });
}

export async function deleteUserWorkflow(userId: string, workflowId: string) {
    const existing = await prisma.workflow.findFirst({
        where: { id: workflowId, userId },
    });
    if (!existing) return false;

    await prisma.workflow.delete({
        where: { id: workflowId },
    });
    return true;
}

export async function validateWorkflowGraph(
    rawNodes: any[],
    options: { requireTrigger?: boolean; requireActive?: boolean } = {}
) {
    if (!Array.isArray(rawNodes)) {
        throw new Error('Workflow nodes must be an array.');
    }
    if (rawNodes.length === 0) {
        if (options.requireTrigger) {
            throw new Error('Workflow must contain at least one node to execute.');
        }
        return;
    }

    const nodeTypes = Array.from(
        new Set(
            rawNodes.map((n) => String(n.data?.nodeType || n.type || '').toLowerCase()).filter(Boolean)
        )
    );

    const definitions = await prisma.nodeDefinition.findMany({
        where: { type: { in: nodeTypes } },
        select: { type: true, isTrigger: true, availability: true },
    });

    const defMap = new Map(definitions.map((d) => [d.type, d]));

    let triggerCount = 0;
    for (const raw of rawNodes) {
        const type = String(raw.data?.nodeType || raw.type || '').toLowerCase();
        const def = defMap.get(type);
        if (!def) {
            throw new Error(`Unknown node type: '${type}'`);
        }
        if (options.requireActive && def.availability !== 'active') {
            throw new Error(`Node '${type}' is not active (${def.availability}).`);
        }
        if (def.isTrigger) {
            triggerCount += 1;
        }
    }

    if (triggerCount > 1) {
        throw new Error('A workflow can contain at most one trigger node.');
    }
    if (options.requireTrigger && triggerCount === 0) {
        throw new Error('A workflow must start with a trigger node.');
    }
}
