import React, { useState, useMemo } from 'react';
import { useCatalog } from '../hooks/useCatalog';
import type { NodeDefinition, TriggerMechanism } from '../types/catalog';
import { SearchIcon, CloseIcon } from './Icons';
import { NodeIcon } from './icons/NodeIcon';

interface NodeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectNode: (node: NodeDefinition) => void;
  initialCategory?: string;
  allowedCategories?: string[];
  hasTrigger?: boolean;
  title?: string;
}

export function NodeSelectorModal({
  isOpen,
  onClose,
  onSelectNode,
  initialCategory,
  allowedCategories,
  hasTrigger = false,
  title = 'Select a step to add',
}: NodeSelectorModalProps) {
  const {
    categories,
    triggerMechanisms,
    activeCategory,
    setActiveCategory,
    nodes,
    loading,
    error,
  } = useCatalog();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMechanism, setSelectedMechanism] = useState<TriggerMechanism | null>(null);

  const isTriggerMode =
    allowedCategories?.length === 1 && allowedCategories[0] === 'triggers';

  const visibleCategories = useMemo(() => {
    if (!allowedCategories || allowedCategories.length === 0) {
      return categories;
    }
    return categories.filter((cat) => allowedCategories.includes(cat.slug));
  }, [categories, allowedCategories]);

  React.useEffect(() => {
    if (!isOpen) return;
    setSelectedMechanism(null);
    setSearchQuery('');

    if (
      initialCategory &&
      (!allowedCategories || allowedCategories.length === 0 || allowedCategories.includes(initialCategory))
    ) {
      setActiveCategory(initialCategory);
      return;
    }

    if (
      visibleCategories.length > 0 &&
      !visibleCategories.some((cat) => cat.slug === activeCategory)
    ) {
      setActiveCategory(visibleCategories[0].slug);
    }
  }, [isOpen, initialCategory, allowedCategories, visibleCategories, activeCategory, setActiveCategory]);

  const filteredNodes = useMemo(() => {
    let baseNodes = nodes;
    if (isTriggerMode && selectedMechanism) {
      baseNodes = nodes.filter((n) => n.triggerType === selectedMechanism.slug);
    }

    if (!searchQuery.trim()) return baseNodes;
    const q = searchQuery.toLowerCase().trim();
    return baseNodes.filter(
      (node) =>
        node.name.toLowerCase().includes(q) ||
        (node.description && node.description.toLowerCase().includes(q)) ||
        node.type.toLowerCase().includes(q)
    );
  }, [nodes, searchQuery, isTriggerMode, selectedMechanism]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="bg-[var(--color-surface)] rounded-2xl shadow-2xl border border-[var(--color-border)] w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border-subtle)]">
          <div className="flex items-center gap-2.5">
            {isTriggerMode && selectedMechanism && (
              <button
                type="button"
                onClick={() => setSelectedMechanism(null)}
                className="text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] px-2 py-1 rounded-lg hover:bg-[var(--color-surface-muted)] transition-colors cursor-pointer"
              >
                ← Back
              </button>
            )}
            <div>
              <h2 className="text-base font-semibold text-[var(--color-text-primary)] tracking-tight">
                {isTriggerMode && selectedMechanism ? selectedMechanism.name : title}
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                {isTriggerMode
                  ? selectedMechanism
                    ? selectedMechanism.description || 'Choose a trigger to start your workflow.'
                    : 'A trigger is a step that starts your workflow.'
                  : 'Choose a node from the catalog to add to your workflow.'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)] transition-colors cursor-pointer"
            title="Close"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Category Tabs */}
        {(!isTriggerMode || selectedMechanism !== null) && (
          <>
            <div className="px-6 pt-4 pb-3">
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)]">
                  <SearchIcon className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Search nodes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="w-full pl-10 pr-8 py-2 bg-[var(--color-surface-muted)] border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:bg-[var(--color-surface)] focus:border-[var(--color-focus)] transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
                  >
                    <CloseIcon className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {!isTriggerMode && (
              <div className="flex gap-1.5 px-6 pb-3 overflow-x-auto border-b border-[var(--color-border-subtle)] hide-scrollbars">
                {visibleCategories.map((cat) => {
                  const isActive = cat.slug === activeCategory;
                  return (
                    <button
                      key={cat.slug}
                      onClick={() => {
                        setActiveCategory(cat.slug);
                        setSearchQuery('');
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[var(--color-primary)] text-white shadow-sm'
                          : 'bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] hover:bg-slate-200/70 border border-[var(--color-border)]'
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 min-h-[260px]">
          {isTriggerMode && !selectedMechanism ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {triggerMechanisms.map((mech) => {
                const matchingNodes = nodes.filter((n) => n.triggerType === mech.slug);
                const activeNodes = matchingNodes.filter((n) => n.availability === 'active');
                const isClickable = mech.isAvailable && matchingNodes.length > 0;

                return (
                  <button
                    key={mech.slug}
                    type="button"
                    disabled={!isClickable}
                    onClick={() => {
                      if (!isClickable) return;
                      if (activeNodes.length === 1 && matchingNodes.length === 1) {
                        onSelectNode(activeNodes[0]);
                        onClose();
                      } else {
                        setSelectedMechanism(mech);
                      }
                    }}
                    className={`flex items-start gap-3 p-4 rounded-xl border text-left relative transition-all ${
                      isClickable
                        ? 'bg-[var(--color-surface)] border-[var(--color-border)] hover:border-[var(--color-primary)] hover:shadow-sm cursor-pointer active:scale-[0.99]'
                        : 'bg-[var(--color-surface-muted)] border-[var(--color-border-subtle)] opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border bg-[var(--color-primary-light)] border-[var(--color-primary-border)] text-[var(--color-primary)]">
                      <NodeIcon icon={mech.icon} className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0 pr-8">
                      <span className="text-xs font-bold text-[var(--color-text-primary)]">{mech.name}</span>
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
          ) : loading && nodes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-[var(--color-text-secondary)] text-xs gap-2">
              <span>Loading catalog...</span>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-48 text-[var(--color-error)] text-xs gap-1">
              <span>Failed to load nodes</span>
              <span className="text-[var(--color-text-secondary)]">{error}</span>
            </div>
          ) : filteredNodes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-[var(--color-text-secondary)] text-xs gap-2">
              <SearchIcon className="w-5 h-5 opacity-50" />
              <span>No nodes found matching &ldquo;{searchQuery}&rdquo;</span>
            </div>
          ) : (
            <>
              {hasTrigger && activeCategory === 'triggers' && !isTriggerMode && (
                <div className="mb-3 p-3 rounded-xl bg-[var(--color-warning-bg)] border border-amber-200 text-xs text-[var(--color-warning)]">
                  This workflow already has a trigger. Delete the existing trigger node if you want to choose a different one.
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredNodes.map((node) => {
                  const isActive = node.availability === 'active';
                  const isBlockedByTriggerRule = hasTrigger && node.isTrigger;
                  const isAvailable = isActive && !isBlockedByTriggerRule;

                  return (
                    <button
                      key={node.type}
                      disabled={!isAvailable}
                      onClick={() => {
                        if (isAvailable) {
                          onSelectNode(node);
                          onClose();
                        }
                      }}
                      className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all relative ${
                        isAvailable
                          ? 'bg-[var(--color-surface)] border-[var(--color-border)] hover:border-[var(--color-primary)] hover:shadow-sm cursor-pointer group active:scale-[0.99]'
                          : 'bg-[var(--color-surface-muted)] border-[var(--color-border-subtle)] opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                          isAvailable
                            ? 'bg-[var(--color-primary-light)] border-[var(--color-primary-border)] text-[var(--color-primary)]'
                            : 'bg-[var(--color-surface)] border-[var(--color-border-subtle)] text-[var(--color-text-secondary)]'
                        }`}
                      >
                        <NodeIcon nodeType={node.type} icon={node.icon} className="w-5 h-5" />
                      </div>

                      <div className="flex-1 min-w-0 pr-6">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-[var(--color-text-primary)] truncate">
                            {node.name}
                          </span>
                          {node.isTrigger && (
                            <span className="text-[9px] font-semibold text-[var(--color-primary)] bg-[var(--color-primary-light)] border border-[var(--color-primary-border)] px-1.5 py-0.2 rounded">
                              Trigger
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[var(--color-text-secondary)] line-clamp-2 mt-0.5 leading-tight">
                          {node.description || 'No description provided'}
                        </p>
                      </div>

                      {!isActive ? (
                        <span className="absolute top-3 right-3 text-[9px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                          Soon
                        </span>
                      ) : isBlockedByTriggerRule ? (
                        <span className="absolute top-3 right-3 text-[9px] font-bold text-[var(--color-text-secondary)] bg-[var(--color-surface)] px-1.5 py-0.5 rounded border border-[var(--color-border)]">
                          1 Trigger Max
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-[var(--color-surface-muted)] border-t border-[var(--color-border-subtle)] flex items-center justify-between text-[11px] text-[var(--color-text-secondary)]">
          <span>Active nodes can be added to your workflow.</span>
          <button
            onClick={onClose}
            className="px-3 py-1 text-[var(--color-text-primary)] font-medium transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
