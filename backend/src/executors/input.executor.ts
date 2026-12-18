import type { CanonicalNode } from "../types/workflow.types.js";
import type { INodeExecutor, SingleNodeExecutionResult } from "./executor.types.js";

export class InputExecutor implements INodeExecutor {
    async execute(node: CanonicalNode, context: Record<string, unknown>): Promise<SingleNodeExecutionResult> {
        const startTime = Date.now();
        
        // Support both new structure (fields: [{name, value}]) and legacy (fieldName/inputData)
        const fields = (node.params?.fields as Array<{name: string, value: string}>) || [];
        const output: Record<string, unknown> = {};
        
        if (fields.length > 0) {
            // New multi-field structure
            for (const field of fields) {
                if (field.name) {
                    output[field.name] = field.value || '';
                }
            }
        } else {
            // Legacy single-field structure (backward compatibility)
            const legacyValue = node.params?.fieldName || node.params?.inputData || '';
            output.text = legacyValue;
        }
        
        // Always include timestamp
        output.timestamp = new Date().toISOString();

        const durationMs = Date.now() - startTime;
        return {
            nodeId: node.id,
            nodeType: node.type,
            status: 'SUCCESS',
            output,
            durationMs,
            isMock: true,
        };
    }
}
