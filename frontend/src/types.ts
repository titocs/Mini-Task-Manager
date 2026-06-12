export type TaskStatus = "to_do" | "pending" | "in_progress" | "done";

export type Task = {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string;
};

export type Actor = {
  id: string;
  name: string;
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

export type CreateTaskPayload = {
  title: string;
  description: string;
};

export type UpdateTaskStatusPayload = {
  status: TaskStatus;
  actorId: string;
};

