import { randomUUID } from "node:crypto";
import { ActorRepository } from "../repositories/actorRepository.js";
import { AuditLogRepository } from "../repositories/auditLogRepository.js";
import { TaskRepository } from "../repositories/taskRepository.js";
import {
  CreateTaskInput,
  TASK_STATUSES,
  Task,
  TaskStatus,
  UpdateTaskStatusInput,
} from "../domain/types.js";
import { AppError } from "../errors/appError.js";

const NEXT_STATUS_BY_CURRENT: Record<TaskStatus, TaskStatus | null> = {
  to_do: "pending",
  pending: "in_progress",
  in_progress: "done",
  done: null,
};

export class TaskService {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly auditLogRepository: AuditLogRepository,
    private readonly actorRepository: ActorRepository,
  ) {}

  async getTasks(): Promise<Task[]> {
    const tasks = await this.taskRepository.findAll();
    return tasks.sort((left, right) => left.createdAt.localeCompare(right.createdAt));
  }

  async createTask(input: CreateTaskInput): Promise<Task> {
    if (typeof input.title !== "string") {
      throw new AppError(400, "Title is required");
    }

    if (input.description !== undefined && typeof input.description !== "string") {
      throw new AppError(400, "Description must be a string");
    }

    const title = input.title.trim();
    const description = (input.description ?? "").trim();

    if (!title) {
      throw new AppError(400, "Title is required");
    }

    const task: Task = {
      id: randomUUID(),
      title,
      description,
      status: "to_do",
      createdAt: new Date().toISOString(),
    };

    return this.taskRepository.create(task);
  }

  async updateTaskStatus(taskId: string, input: UpdateTaskStatusInput): Promise<Task> {
    const task = await this.taskRepository.findById(taskId);

    if (!task) {
      throw new AppError(404, "Task not found");
    }

    if (typeof input.status !== "string" || !TASK_STATUSES.includes(input.status as TaskStatus)) {
      throw new AppError(400, "Invalid status");
    }

    if (typeof input.actorId !== "string" || !input.actorId.trim()) {
      throw new AppError(400, "Actor is required");
    }

    const nextStatus = input.status as TaskStatus;
    const actor = await this.actorRepository.findById(input.actorId);

    if (!actor) {
      throw new AppError(400, "Actor not found");
    }

    if (task.status === nextStatus) {
      return task;
    }

    const expectedNextStatus = NEXT_STATUS_BY_CURRENT[task.status];

    // Status changes are intentionally linear and cannot skip or move backward.
    if (expectedNextStatus !== nextStatus) {
      throw new AppError(
        400,
        `Invalid status transition from ${task.status} to ${nextStatus}`,
      );
    }

    const updatedTask: Task = {
      ...task,
      status: nextStatus,
    };

    await this.taskRepository.update(updatedTask);
    await this.auditLogRepository.create({
      id: randomUUID(),
      taskId: task.id,
      actorId: actor.id,
      actorName: actor.name,
      fromStatus: task.status,
      toStatus: nextStatus,
      createdAt: new Date().toISOString(),
    });

    return updatedTask;
  }

  async deleteTask(taskId: string): Promise<void> {
    const task = await this.taskRepository.findById(taskId);

    if (!task) {
      throw new AppError(404, "Task not found");
    }

    await this.taskRepository.delete(taskId);
  }

  async getAuditLogs(taskId: string) {
    return this.auditLogRepository.findByTaskId(taskId);
  }
}
