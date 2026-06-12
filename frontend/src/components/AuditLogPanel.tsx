import { AuditLog, Task } from "../types";

type AuditLogPanelProps = {
  auditLogs: AuditLog[];
  isLoading: boolean;
  selectedTask: Task | null;
};

export function AuditLogPanel({ auditLogs, isLoading, selectedTask }: AuditLogPanelProps) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <p className="eyebrow">Audit Log</p>
        <h2>
          {selectedTask ? `Status history for "${selectedTask.title}"` : "Pick a task to inspect"}
        </h2>
      </div>

      {isLoading ? <div className="empty-state">Loading audit logs...</div> : null}

      {!isLoading && !selectedTask ? (
        <div className="empty-state">Select “View audit log” on any task to see its history.</div>
      ) : null}

      {!isLoading && selectedTask && auditLogs.length === 0 ? (
        <div className="empty-state">No status changes yet for this task.</div>
      ) : null}

      {!isLoading && auditLogs.length > 0 ? (
        <div className="audit-log-list">
          {auditLogs.map((auditLog) => (
            <article className="audit-log-card" key={auditLog.id}>
              <div>
                <strong>{auditLog.actorName}</strong> changed the task from{" "}
                <code>{auditLog.fromStatus}</code> to <code>{auditLog.toStatus}</code>
              </div>
              <span>{new Date(auditLog.createdAt).toLocaleString()}</span>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}

