import { useRef, useState } from 'react';
import { Header } from './components/Header';
import { Canvas } from './components/Canvas';
import { ReactFlowProvider } from '@xyflow/react';
import { useAuth } from './context/AuthContext';
import { AuthPage } from './components/AuthPage';
import { WorkflowsPage } from './components/WorkflowsPage';

function App() {
  const { user, loading, logout } = useAuth();
  const [activeWorkflowId, setActiveWorkflowId] = useState<string | null>(null);

  const runWorkflowRef = useRef<(() => void) | null>(null);
  const saveWorkflowRef = useRef<(() => void) | null>(null);

  const [workflowName, setWorkflowName] = useState('Untitled Workflow');
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [canRun, setCanRun] = useState(false);

  if (loading) {
    return (
      <div className="w-screen h-screen bg-[var(--color-background)] flex items-center justify-center text-xs text-[var(--color-text-secondary)]">
        Loading workspace...
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  if (!activeWorkflowId) {
    return <WorkflowsPage onOpenWorkflow={(id) => setActiveWorkflowId(id)} />;
  }

  const handleBackToWorkflows = () => {
    if (isDirty && !window.confirm('You have unsaved changes. Leave without saving?')) {
      return;
    }
    setActiveWorkflowId(null);
    setIsDirty(false);
  };

  return (
    <div className="w-screen h-screen flex flex-col font-sans bg-background">
      <Header
        workflowName={workflowName}
        onWorkflowNameChange={(name) => {
          setWorkflowName(name);
          setIsDirty(true);
        }}
        isDirty={isDirty}
        isSaving={isSaving}
        onSave={() => saveWorkflowRef.current?.()}
        onRun={() => runWorkflowRef.current?.()}
        isRunning={isRunning}
        canRun={canRun}
        onBackToWorkflows={handleBackToWorkflows}
        onLogout={logout}
      />
      <ReactFlowProvider>
        <Canvas
          workflowId={activeWorkflowId}
          workflowName={workflowName}
          onWorkflowLoaded={(name) => {
            setWorkflowName(name);
            setIsDirty(false);
          }}
          onDirtyChange={setIsDirty}
          onSavingChange={setIsSaving}
          onRegisterSave={(fn) => {
            saveWorkflowRef.current = fn;
          }}
          onRegisterRun={(fn) => {
            runWorkflowRef.current = fn;
          }}
          onRunningChange={setIsRunning}
          onCanRunChange={setCanRun}
        />
      </ReactFlowProvider>
    </div>
  );
}

export default App;
