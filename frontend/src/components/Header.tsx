import { NodqLogo } from './Icons';

interface HeaderProps {
  workflowName: string;
  onWorkflowNameChange: (name: string) => void;
  isDirty: boolean;
  isSaving: boolean;
  onSave: () => void;
  onRun: () => void;
  isRunning: boolean;
  canRun: boolean;
  onBackToWorkflows: () => void;
  onLogout: () => void;
}

export function Header({
  workflowName,
  onWorkflowNameChange,
  isDirty,
  isSaving,
  onSave,
  onRun: _onRun,
  isRunning: _isRunning,
  canRun: _canRun,
  onBackToWorkflows,
  onLogout,
}: HeaderProps) {
  return (
    <header className="w-full h-14 bg-[var(--color-surface)]/95 backdrop-blur-md text-[var(--color-text-primary)] flex items-center justify-between px-6 border-b border-[var(--color-border)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] z-10 shrink-0">
      {/* Left: Back + Nodq Branding + Editable Workflow Name */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBackToWorkflows}
          className="text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] px-2.5 py-1.5 rounded-lg hover:bg-[var(--color-surface-muted)] transition-colors cursor-pointer"
        >
          ← Workflows
        </button>

        <div className="h-5 w-px bg-[var(--color-border)]" />

        <div className="flex items-center gap-2 select-none">
          <NodqLogo className="w-6 h-6" />
        </div>

        <input
          type="text"
          value={workflowName}
          onChange={(e) => onWorkflowNameChange(e.target.value)}
          className="text-sm font-bold text-[var(--color-text-primary)] bg-transparent border border-transparent hover:border-[var(--color-border)] focus:border-[var(--color-focus)] focus:bg-[var(--color-surface)] rounded-lg px-2 py-1 focus:outline-none transition-colors w-48 sm:w-64"
          placeholder="Untitled Workflow"
        />

        <span
          className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
            isDirty
              ? 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]'
              : 'bg-[var(--color-success-bg)] text-[var(--color-success)]'
          }`}
        >
          {isSaving ? 'Saving...' : isDirty ? 'Unsaved' : 'Saved'}
        </span>
      </div>

      {/* Right: Save, Logout */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving || !isDirty}
          className={`font-semibold text-xs px-4 py-2 rounded-xl border transition-all ${
            isSaving || !isDirty
              ? 'border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] cursor-not-allowed'
              : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)] text-[var(--color-text-primary)] cursor-pointer'
          }`}
        >
          {isSaving ? 'Saving...' : 'Save'}
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] px-2.5 py-1.5 rounded-lg hover:bg-[var(--color-surface-muted)] transition-colors cursor-pointer"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
