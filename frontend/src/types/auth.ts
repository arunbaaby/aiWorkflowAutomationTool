export interface User {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
}

export interface WorkflowSummary {
  id: string;
  name: string;
  description?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SavedWorkflow extends WorkflowSummary {
  nodes: any[];
  edges: any[];
  userId: string;
}
