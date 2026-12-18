import { useEffect, useState } from 'react';
import type { WorkflowSummary } from '../types/auth';
import { createWorkflow, deleteWorkflow, listWorkflows, updateWorkflow } from '../services/workflowService';
import { NodqLogo, PlusIcon, CloseIcon } from './Icons';
import { useAuth } from '../context/AuthContext';

interface WorkflowsPageProps {
  onOpenWorkflow: (workflowId: string) => void;
}

export function WorkflowsPage({ onOpenWorkflow }: WorkflowsPageProps) {
  const { user, logout } = useAuth();
  const [workflows, setWorkflows] = useState<WorkflowSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await listWorkflows();
      setWorkflows(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load workflows');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    try {
      const created = await createWorkflow({ name: 'Untitled Workflow', nodes: [], edges: [] });
      onOpenWorkflow(created.id);
    } catch (err: any) {
      setError(err.message || 'Failed to create workflow');
    }
  };

  const handleRename = async (id: string) => {
    if (!renameValue.trim()) {
      setRenamingId(null);
      return;
    }
    try {
      await updateWorkflow(id, { name: renameValue.trim() });
      setRenamingId(null);
      await load();
    } catch (err: any) {
      setError(err.message || 'Failed to rename workflow');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteWorkflow(id);
      setWorkflows((prev) => prev.filter((w) => w.id !== id));
    } catch (err: any) {
      setError(err.message || 'Failed to delete workflow');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-background)] flex flex-col">
      {/* Top Bar */}
      <header className="w-full h-14 bg-[var(--color-surface)] border-b border-[var(--color-border)] px-6 flex items-center justify-between">
        <div className="flex items-center gap-2 select-none">
          <NodqLogo className="w-7 h-7" />
          <span className="text-xl font-black tracking-tight text-[var(--color-text-primary)]">Nodq</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[var(--color-text-secondary)]">{user?.email}</span>
          <button
            type="button"
            onClick={logout}
            className="text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] cursor-pointer"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl w-full mx-auto px-6 py-10 flex-1">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-[var(--color-text-primary)]">My Workflows</h1>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
              Create, open, and manage your saved automations.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCreate}
            className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            <span>New Workflow</span>
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[var(--color-error-bg)] border border-red-200 text-xs text-[var(--color-error)]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-xs text-[var(--color-text-secondary)] py-12 text-center">
            Loading workflows...
          </div>
        ) : workflows.length === 0 ? (
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-12 text-center">
            <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">No workflows yet</h2>
            <p className="text-xs text-[var(--color-text-secondary)] mt-1 mb-4">
              Create your first workflow to start automating with Nodq.
            </p>
            <button
              type="button"
              onClick={handleCreate}
              className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer inline-flex items-center gap-1.5"
            >
              <PlusIcon className="w-4 h-4" />
              <span>Create Workflow</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {workflows.map((wf) => (
              <div
                key={wf.id}
                className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-4 flex items-center justify-between gap-4 hover:border-[var(--color-primary-border)] transition-colors"
              >
                <div className="min-w-0 flex-1">
                  {renamingId === wf.id ? (
                    <input
                      type="text"
                      autoFocus
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onBlur={() => handleRename(wf.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleRename(wf.id);
                        if (e.key === 'Escape') setRenamingId(null);
                      }}
                      className="text-sm font-bold text-[var(--color-text-primary)] px-2 py-1 border border-[var(--color-focus)] rounded-lg bg-[var(--color-surface-muted)] focus:outline-none"
                    />
                  ) : (
                    <h3 className="text-sm font-bold text-[var(--color-text-primary)] truncate">
                      {wf.name}
                    </h3>
                  )}
                  <p className="text-[11px] text-[var(--color-text-secondary)] mt-0.5">
                    Updated {new Date(wf.updatedAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenWorkflow(wf.id)}
                    className="px-3.5 py-1.5 rounded-lg bg-[var(--color-primary-light)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingId(wf.id);
                      setRenameValue(wf.name);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
                  >
                    Rename
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(wf.id)}
                    className="p-1.5 rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-error)] hover:bg-[var(--color-error-bg)] transition-colors cursor-pointer"
                    title="Delete workflow"
                  >
                    <CloseIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
