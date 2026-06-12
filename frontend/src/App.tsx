import { useEffect, useState } from "react";
import { apiClient } from "./api/client";
import { AuditLogPanel } from "./components/AuditLogPanel";
import { TaskForm } from "./components/TaskForm";
import { TaskList } from "./components/TaskList";
import { Actor, AuditLog, Task, TaskStatus } from "./types";

const NEXT_STATUS_BY_CURRENT: Record<TaskStatus, TaskStatus | null> = {
  to_do: "pending",
  pending: "in_progress",
  in_progress: "done",
  done: null,
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [actors, setActors] = useState<Actor[]>([]);
  const [selectedActorId, setSelectedActorId] = useState("");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [isLoadingAuditLogs, setIsLoadingAuditLogs] = useState(false);
  const [pendingTaskId, setPendingTaskId] = useState<string>();
  const [errorMessage, setErrorMessage] = useState<string>();

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [taskResponse, actorResponse] = await Promise.all([
          apiClient.getTasks(),
          apiClient.getActors(),
        ]);

        setTasks(taskResponse);
        setActors(actorResponse);
        setSelectedActorId(actorResponse[0]?.id ?? "");
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Failed to load data");
      }
    }

    void loadInitialData();
  }, []);

  async function handleCreateTask(values: { title: string; description: string }) {
    setErrorMessage(undefined);
    setIsCreatingTask(true);

    try {
      const createdTask = await apiClient.createTask(values);
      setTasks((currentTasks) => [...currentTasks, createdTask]);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to create task");
      throw error;
    } finally {
      setIsCreatingTask(false);
    }
  }

  async function handleAdvanceStatus(task: Task) {
    const nextStatus = NEXT_STATUS_BY_CURRENT[task.status];

    if (!nextStatus || !selectedActorId) {
      return;
    }

    setErrorMessage(undefined);
    setPendingTaskId(task.id);

    try {
      const updatedTask = await apiClient.updateTaskStatus(task.id, {
        status: nextStatus,
        actorId: selectedActorId,
      });

      setTasks((currentTasks) =>
        currentTasks.map((currentTask) => (currentTask.id === updatedTask.id ? updatedTask : currentTask)),
      );

      if (selectedTask?.id === updatedTask.id) {
        await handleViewAuditLogs(updatedTask);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to update status");
    } finally {
      setPendingTaskId(undefined);
    }
  }

  async function handleDeleteTask(taskId: string) {
    setErrorMessage(undefined);
    setPendingTaskId(taskId);

    try {
      await apiClient.deleteTask(taskId);
      setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId));

      if (selectedTask?.id === taskId) {
        setSelectedTask(null);
        setAuditLogs([]);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to delete task");
    } finally {
      setPendingTaskId(undefined);
    }
  }

  async function handleViewAuditLogs(task: Task) {
    setErrorMessage(undefined);
    setSelectedTask(task);
    setIsLoadingAuditLogs(true);

    try {
      const logs = await apiClient.getAuditLogs(task.id);
      setAuditLogs(logs);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to load audit logs");
    } finally {
      setIsLoadingAuditLogs(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <p className="eyebrow">Mini Task Manager</p>
      </section>

      {errorMessage ? <div className="error-banner">{errorMessage}</div> : null}

      <div className="layout">
        <TaskForm isSubmitting={isCreatingTask} onSubmit={handleCreateTask} />
        <AuditLogPanel
          auditLogs={auditLogs}
          isLoading={isLoadingAuditLogs}
          selectedTask={selectedTask}
        />
      </div>

      <TaskList
        actors={actors}
        selectedActorId={selectedActorId}
        tasks={tasks}
        pendingTaskId={pendingTaskId}
        onSelectActor={setSelectedActorId}
        onAdvanceStatus={handleAdvanceStatus}
        onDeleteTask={handleDeleteTask}
        onViewAuditLogs={handleViewAuditLogs}
      />
    </main>
  );
}

