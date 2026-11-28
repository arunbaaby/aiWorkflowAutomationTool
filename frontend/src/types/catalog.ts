export interface NodeCategory {
  slug: string;
  name: string;
  description?: string;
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
  description?: string;
  icon: string;
  isTrigger: boolean;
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