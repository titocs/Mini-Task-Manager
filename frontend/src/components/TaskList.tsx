import { Actor, Task, TaskStatus } from "../types";

const NEXT_STATUS_LABEL: Record<TaskStatus, string | null> = {
  to_do: "Move to pending",
  pending: "Start progress",
  in_progress: "Mark done",
  done: null,
};

const NEXT_STATUS_VALUE: Record<TaskStatus, TaskStatus | null> = {
  to_do: "pending",
  pending: "in_progress",
  in_progress: "done",
  done: null,
};

type TaskListProps = {
  actors: Actor[];
  selectedActorId: string;
  tasks: Task[];
  pendingTaskId?: string;
  onSelectActor: (actorId: string) => void;
  onAdvanceStatus: (task: Task) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
  onViewAuditLogs: (task: Task) => Promise<void>;
};

export function TaskList({
  actors,
  selectedActorId,
  tasks,
  pendingTaskId,
  onSelectActor,
  onAdvanceStatus,
  onDeleteTask,
  onViewAuditLogs,
}: TaskListProps) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <p className="eyebrow">Active Tasks</p>
      </div>

      <div className="actor-picker">
        <label>
          <span>Actor for status changes</span>
          <select value={selectedActorId} onChange={(event) => onSelectActor(event.target.value)}>
            {actors.map((actor) => (
              <option key={actor.id} value={actor.id}>
                {actor.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="task-grid">
        {tasks.length === 0 ? (
          <div className="empty-state">No active tasks yet. Create one to get started.</div>
        ) : null}

        {tasks.map((task) => {
          const nextStatus = NEXT_STATUS_VALUE[task.status];
          const nextStatusLabel = NEXT_STATUS_LABEL[task.status];
          const isBusy = pendingTaskId === task.id;

          return (
            <article className="task-card" key={task.id}>
              <div className="task-card-header">
                <span className={`status-badge status-${task.status}`}>{task.status}</span>
                <span className="task-date">
                  {new Date(task.createdAt).toLocaleString()}
                </span>
              </div>

              <h3>{task.title}</h3>
              <p>{task.description || "No description provided."}</p>

              <div className="task-actions">
                <button type="button" onClick={() => onViewAuditLogs(task)} disabled={isBusy}>
                  View audit log
                </button>

                {nextStatus && nextStatusLabel ? (
                  <button
                    type="button"
                    className="primary"
                    onClick={() => onAdvanceStatus(task)}
                    disabled={isBusy}
                  >
                    {isBusy ? "Saving..." : nextStatusLabel}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="primary"
                    onClick={() => onAdvanceStatus(task)}
                    disabled
                  >
                    Completed
                  </button>
                )}

                <button
                  type="button"
                  className="danger"
                  onClick={() => onDeleteTask(task.id)}
                  disabled={isBusy}
                >
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
