import { useState, useMemo, useEffect } from 'react';
import { useCatalog } from '../hooks/useCatalog';
import type { NodeDefinition, TriggerMechanism } from '../types/catalog';
import { SearchIcon, CloseIcon, PlusIcon } from './Icons';
import { NodeIcon } from './icons/NodeIcon';

interface NodeBrowserPanelProps {
  isOpen: boolean;
  initialMode: 'triggers' | 'next-step';
  allNodes: NodeDefinition[];
  onClose: () => void;
  onSelectNode: (node: NodeDefinition) => void;
}

export function NodeBrowserPanel({
  isOpen,
  initialMode,
  allNodes,
  onClose,
  onSelectNode,
}: NodeBrowserPanelProps) {
  const { categories, triggerMechanisms, loading, error } = useCatalog();
  const [mode, setMode] = useState<'triggers' | 'next-step'>(initialMode);
  const [selectedMechanism, setSelectedMechanism] = useState<TriggerMechanism | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setSelectedMechanism(null);
    setExpandedCategory(null);
    setSearchQuery('');
  }, [isOpen, initialMode]);

  const nonTriggerCategories = useMemo(
    () => categories.filter((c) => c.slug !== 'triggers'),
    [categories]
  );

  const triggerNodes = useMemo(
    () => allNodes.filter((n) => n.isTrigger),
    [allNodes]
  );

  const nonTriggerNodes = useMemo(
    () => allNodes.filter((n) => !n.isTrigger),
    [allNodes]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return [];
    const pool = mode === 'triggers' ? triggerNodes : nonTriggerNodes;
    return pool.filter(
      (n) =>
        n.name.toLowerCase().includes(q) ||
        (n.appSlug && n.appSlug.toLowerCase().includes(q)) ||
        (n.description && n.description.toLowerCase().includes(q)) ||
        n.type.toLowerCase().includes(q)
    );
  }, [searchQuery, mode, triggerNodes, nonTriggerNodes]);

  if (!isOpen) return null;

  const renderNodeRow = (node: NodeDefinition) => {
    const isSelectable = node.availability === 'active' || node.availability === 'beta';

    return (
      <button
        key={node.type}
        type="button"
        disabled={!isSelectable}
        onClick={() => {
          if (isSelectable) {
            onSelectNode(node);
          }
        }}
        className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-all relative ${
          isSelectable
            ? 'bg-[var(--color-surface)] border-[var(--color-border)] hover:border-[var(--color-primary)] hover:shadow-xs cursor-pointer'
            : 'bg-[var(--color-surface-muted)] border-[var(--color-border-subtle)] opacity-60 cursor-not-allowed'
        }`}
      >
        <div
          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
            isSelectable
              ? 'bg-[var(--color-primary-light)] border-[var(--color-primary-border)] text-[var(--color-primary)]'
              : 'bg-[var(--color-surface)] border-[var(--color-border-subtle)] text-[var(--color-text-secondary)]'
          }`}
        >
          <NodeIcon nodeType={node.type} icon={node.icon} className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0 pr-10">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-[var(--color-text-primary)] truncate">
              {node.name}
            </span>
            {node.availability === 'beta' && (
              <span className="text-[9px] font-semibold text-[var(--color-focus)] bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                Beta
              </span>
            )}
          </div>
          <p className="text-[11px] text-[var(--color-text-secondary)] line-clamp-2 mt-0.5 leading-tight">
            {node.description || 'No description'}
          </p>
        </div>
        {node.availability === 'coming_soon' && (
          <span className="absolute top-3 right-3 text-[9px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
            Soon
          </span>
        )}
      </button>
    );
  };

  return (
    <aside className="w-96 h-full bg-[var(--color-surface)] border-l border-[var(--color-border)] flex flex-col overflow-hidden shrink-0 z-10">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border-subtle)]">
        <div className="flex items-center gap-2 min-w-0">
          {(selectedMechanism || (mode === 'triggers' && initialMode === 'next-step')) && (
            <button
              type="button"
              onClick={() => {
                if (selectedMechanism) {
                  setSelectedMechanism(null);
                } else {
                  setMode('next-step');
                }
              }}
              className="text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] px-2 py-1 rounded-lg hover:bg-[var(--color-surface-muted)] cursor-pointer shrink-0"
            >
              ← Back
            </button>
          )}
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[var(--color-text-primary)] truncate">
              {mode === 'triggers'
                ? selectedMechanism
                  ? selectedMechanism.name
                  : 'What triggers your workflow?'
                : 'What happens next?'}
            </h2>
            <p className="text-[11px] text-[var(--color-text-secondary)] truncate">
              {mode === 'triggers'
                ? selectedMechanism?.description || 'A trigger starts your workflow.'
                : 'Choose a category or search for a node.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)] cursor-pointer shrink-0"
          title="Close"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Search Bar */}
      <div className="px-5 pt-3 pb-2 border-b border-[var(--color-border-subtle)]">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)]">
            <SearchIcon className="w-3.5 h-3.5" />
          </span>
          <input
            type="text"
            placeholder="Search nodes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
            className="w-full pl-9 pr-8 py-2 bg-[var(--color-surface-muted)] border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:bg-[var(--color-surface)] focus:border-[var(--color-focus)]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
            >
              <CloseIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
        {loading && categories.length === 0 ? (
          <div className="text-xs text-[var(--color-text-secondary)] text-center py-8">
            Loading catalog...
          </div>
        ) : error ? (
          <div className="text-xs text-[var(--color-error)] text-center py-8">{error}</div>
        ) : searchQuery.trim() ? (
          searchResults.length === 0 ? (
            <div className="text-xs text-[var(--color-text-secondary)] text-center py-8">
              No nodes found matching &ldquo;{searchQuery}&rdquo;
            </div>
          ) : (
            <div className="flex flex-col gap-2">{searchResults.map(renderNodeRow)}</div>
          )
        ) : mode === 'triggers' ? (
          selectedMechanism ? (
            <div className="flex flex-col gap-2">
              {triggerNodes
                .filter((n) => n.triggerType === selectedMechanism.slug)
                .map(renderNodeRow)}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {triggerMechanisms.map((mech) => {
                const matching = triggerNodes.filter((n) => n.triggerType === mech.slug);
                const active = matching.filter(
                  (n) => n.availability === 'active' || n.availability === 'beta'
                );
                const isClickable = mech.isAvailable && matching.length > 0;

                return (
                  <button
                    key={mech.slug}
                    type="button"
                    disabled={!isClickable}
                    onClick={() => {
                      if (!isClickable) return;
                      if (active.length === 1 && matching.length === 1) {
                        onSelectNode(active[0]);
                      } else {
                        setSelectedMechanism(mech);
                      }
                    }}
                    className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left relative transition-all ${
                      isClickable
                        ? 'bg-[var(--color-surface)] border-[var(--color-border)] hover:border-[var(--color-primary)] hover:shadow-xs cursor-pointer'
                        : 'bg-[var(--color-surface-muted)] border-[var(--color-border-subtle)] opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border bg-[var(--color-primary-light)] border-[var(--color-primary-border)] text-[var(--color-primary)]">
                      <NodeIcon icon={mech.icon} className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0 pr-8">
                      <div className="text-xs font-bold text-[var(--color-text-primary)]">
                        {mech.name}
                      </div>
                      <p className="text-[11px] text-[var(--color-text-secondary)] mt-0.5 leading-tight">
                        {mech.description}
                      </p>
                    </div>
                    {!isClickable && (
                      <span className="absolute top-3 right-3 text-[9px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                        Soon
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )
        ) : (
          <div className="flex flex-col gap-2">
            {nonTriggerCategories.map((cat) => {
              const catNodes = nonTriggerNodes.filter((n) => n.categorySlug === cat.slug);
              const isExpanded = expandedCategory === cat.slug;

              return (
                <div
                  key={cat.slug}
                  className="border border-[var(--color-border-subtle)] rounded-xl overflow-hidden bg-[var(--color-surface)]"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedCategory(isExpanded ? null : cat.slug)}
                    className="w-full flex items-center justify-between p-3 text-left hover:bg-[var(--color-surface-muted)] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--color-text-primary)]">
                        {cat.name}
                      </div>
                      {cat.description && (
                        <div className="text-[11px] text-[var(--color-text-secondary)] truncate">
                          {cat.description}
                        </div>
                      )}
                    </div>
                    <span className="text-xs text-[var(--color-text-secondary)] ml-2">
                      {isExpanded ? '−' : '+'}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="p-2.5 pt-0 flex flex-col gap-2 border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)]/40">
                      {catNodes.length === 0 ? (
                        <div className="text-[11px] text-[var(--color-text-secondary)] py-2 text-center">
                          No nodes in this category yet.
                        </div>
                      ) : (
                        catNodes.map(renderNodeRow)
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Add another trigger */}
            <button
              type="button"
              onClick={() => {
                setMode('triggers');
                setSelectedMechanism(null);
              }}
              className="mt-2 w-full flex items-center justify-center gap-1.5 p-3 rounded-xl border border-dashed border-[var(--color-border)] text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-light)] hover:border-[var(--color-primary-border)] transition-colors cursor-pointer"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              <span>Add another trigger</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
