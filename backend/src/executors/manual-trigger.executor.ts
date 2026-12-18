import type { CanonicalNode } from "../types/workflow.types.js";
import type { INodeExecutor, SingleNodeExecutionResult } from "./executor.types.js";

export class ManualTriggerExecutor implements INodeExecutor {
    async execute(node: CanonicalNode, _context: Record<string, unknown>): Promise<SingleNodeExecutionResult> {
        const startTime = Date.now();

        const durationMs = Date.now() - startTime;
        return {
            nodeId: node.id,
            nodeType: node.type,
            status: 'SUCCESS',
            output: {
                triggeredAt: new Date().toISOString(),
                triggerType: 'manual',
            },
            durationMs,
            isMock: false,
        };
    }
}
