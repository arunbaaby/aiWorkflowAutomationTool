export interface NodeCategory {
  slug: string;
  name: string;
  description?: string | null;
  displayOrder: number;
  isAvailable: boolean;
}

export interface TriggerMechanism {
  slug: string;
  name: string;
  description?: string | null;
  icon: string;
  displayOrder: number;
  isAvailable: boolean;
}

export interface NodeFieldSchema {
  key: string;
  type: 'text' | 'textarea' | 'select' | 'number' | 'boolean';
  label: string;
  placeholder?: string;
  options?: { label: string; value: string }[];
  defaultValue?: any;
}

export interface NodeDefinition {
  type: string;
  name: string;
  description?: string | null;
  icon: string;
  appSlug?: string | null;
  operation?: string | null;
  isTrigger: boolean;
  triggerType?: string | null;
  availability: 'active' | 'coming_soon' | 'beta';
  badge?: string | null;
  defaultParams: Record<string, any>;
  fields: NodeFieldSchema[];
  categorySlug: string;
  category?: {
    slug: string;
    name: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}
