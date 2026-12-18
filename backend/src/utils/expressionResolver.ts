function getNestedValue(obj: unknown, path: string): unknown {
  if (!path) return obj;
  const parts = path.split('.');
  let current: any = obj;

  for (const part of parts) {
    if (current === null || current === undefined || typeof current !== 'object' || !(part in current)) {
      return undefined;
    }
    current = current[part];
  }

  return current;
}

export function resolveExpressions(
  template: string,
  nodeContext: Record<string, unknown>
): string {
    // early return. if no dynamic data at all in the template
  if (!template.includes('{{')) {
    return template;
  }

  const incomingNodeIds = Object.keys(nodeContext);

  return template.replace(/\{\{\s*(.*?)\s*\}\}/g, (fullMatch, rawExpr: string) => {
    const expr = rawExpr.trim();
    let targetData: unknown;
    let propertyPath = '';

    // Case 1: $json or $json.field.nested
    if (expr === '$json' || expr.startsWith('$json.')) {
      if (incomingNodeIds.length === 0) {
        throw new Error(`Cannot resolve "${fullMatch}": node has no incoming data.`);
      }
      if (incomingNodeIds.length > 1) {
        throw new Error(
          `Cannot resolve "${fullMatch}": multiple incoming nodes (${incomingNodeIds.join(', ')}) exist. Use $node["node_id"].json instead.`
        );
      }
      targetData = nodeContext[incomingNodeIds[0]!];
      propertyPath = expr === '$json' ? '' : expr.slice('$json.'.length);
    }
    // Case 2: $node["node_id"].json or $node["node_id"].json.field
    else {
      const nodeMatch = /^\$node\[["']([^"']+)["']\]\.json(?:\.(.+))?$/.exec(expr);
      if (!nodeMatch) {
        throw new Error(`Invalid expression syntax: "${fullMatch}".`);
      }
      const [, nodeId, path] = nodeMatch;
      if (!nodeId || !(nodeId in nodeContext)) {
        throw new Error(
          `Cannot resolve "${fullMatch}": node "${nodeId}" has no output in the current context.`
        );
      }
      targetData = nodeContext[nodeId];
      propertyPath = path || '';
    }

    const resolved = getNestedValue(targetData, propertyPath);
    if (resolved === undefined) {
      throw new Error(
        `Cannot resolve "${fullMatch}": property "${propertyPath}" does not exist.`
      );
    }

    return typeof resolved === 'object' ? JSON.stringify(resolved) : String(resolved);
  });
}