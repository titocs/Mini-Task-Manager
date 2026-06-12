import { Actor, AuditLog, CreateTaskPayload, Task, UpdateTaskStatusPayload } from "../types";

const API_BASE_URL = "http://localhost:3001";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(errorBody?.message ?? "Request failed");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const apiClient = {
  getTasks: () => request<Task[]>("/tasks"),
  createTask: (payload: CreateTaskPayload) =>
    request<Task>("/tasks", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateTaskStatus: (taskId: string, payload: UpdateTaskStatusPayload) =>
    request<Task>(`/tasks/${taskId}/status`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteTask: (taskId: string) =>
    request<void>(`/tasks/${taskId}`, {
      method: "DELETE",
    }),
  getAuditLogs: (taskId: string) => request<AuditLog[]>(`/tasks/${taskId}/audit-logs`),
  getActors: () => request<Actor[]>("/actors"),
};

