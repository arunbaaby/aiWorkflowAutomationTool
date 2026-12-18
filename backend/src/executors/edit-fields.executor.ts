import type { CanonicalNode } from '../types/workflow.types.js';
import type { INodeExecutor, SingleNodeExecutionResult } from './executor.types.js';
import { resolveExpressions } from '../utils/expressionResolver.js';

export class EditFieldsExecutor implements INodeExecutor {
  async execute(node: CanonicalNode, context: Record<string, unknown>): Promise<SingleNodeExecutionResult> {
    const startTime = Date.now();
    try {
      const fields = (node.params?.fields as Array<{name: string, value: string}>) || [];
      const output: Record<string, unknown> = {};
      
      for (const field of fields) {
        if (!field.name) continue;
        const resolved = field.value ? resolveExpressions(field.value, context) : '';
        output[field.name] = resolved;
      }
      
      return {
        nodeId: node.id,
        nodeType: node.type,
        status: 'SUCCESS',
        output: { json: output },  // Standard shape for $json access
        durationMs: Date.now() - startTime,
        isMock: false,
      };
    } catch (error: any) {
      return {
        nodeId: node.id,
        nodeType: node.type,
        status: 'FAILED',
        error: error.message,
        durationMs: Date.now() - startTime,
        isMock: false,
      };
    }
  }
}
