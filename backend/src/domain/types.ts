export const TASK_STATUSES = ["to_do", "pending", "in_progress", "done"] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export type Task = {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string;
};

export type AuditLog = {
  id: string;
  taskId: string;
  actorId: string;
  actorName: string;
  fromStatus: TaskStatus;
  toStatus: TaskStatus;
  createdAt: string;
};

export type Actor = {
  id: string;
  name: string;
};

export type CreateTaskInput = {
  title: string;
  description?: string;
};

export type UpdateTaskStatusInput = {
  status: TaskStatus;
  actorId: string;
};

