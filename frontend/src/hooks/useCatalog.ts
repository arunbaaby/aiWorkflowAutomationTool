import { useState, useEffect, useCallback } from 'react';
import type { NodeCategory, NodeDefinition, TriggerMechanism } from '../types/catalog';
import { fetchCategories, fetchNodes, fetchTriggerMechanisms } from '../services/catalogService';

export function useCatalog() {
  const [categories, setCategories] = useState<NodeCategory[]>([]);
  const [triggerMechanisms, setTriggerMechanisms] = useState<TriggerMechanism[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [nodes, setNodes] = useState<NodeDefinition[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // 1. Fetch categories on mount
  useEffect(() => {
    let isMounted = true;

    async function loadCategories() {
      try {
        setLoading(true);
        setError(null);
        const [data, mechanisms] = await Promise.all([
          fetchCategories(),
          fetchTriggerMechanisms(),
        ]);
        if (isMounted) {
          setCategories(data);
          setTriggerMechanisms(mechanisms);
          if (data.length > 0 && !activeCategory) {
            // Default to 'integrations' if present, otherwise the first category
            const defaultCategory = data.find((c) => c.slug === 'integrations') || data[0];
            if (defaultCategory) {
              setActiveCategory(defaultCategory.slug);
            }
          }
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message || 'Failed to load categories');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Fetch nodes whenever activeCategory changes
  const loadNodes = useCallback(async (categorySlug?: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchNodes(categorySlug);
      setNodes(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load nodes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeCategory) {
      loadNodes(activeCategory);
    }
  }, [activeCategory, loadNodes]);

  return {
    categories,
    triggerMechanisms,
    activeCategory,
    setActiveCategory,
    nodes,
    loading,
    error,
    refreshNodes: () => loadNodes(activeCategory),
  };
}