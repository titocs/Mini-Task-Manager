import { Request, Response, NextFunction } from "express";
import { TaskService } from "../services/taskService.js";

export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  getTasks = async (_request: Request, response: Response, next: NextFunction) => {
    try {
      const tasks = await this.taskService.getTasks();
      response.json(tasks);
    } catch (error) {
      next(error);
    }
  };

  createTask = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const task = await this.taskService.createTask(request.body);
      response.status(201).json(task);
    } catch (error) {
      next(error);
    }
  };

  updateTaskStatus = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const task = await this.taskService.updateTaskStatus(request.params.id, request.body);
      response.json(task);
    } catch (error) {
      next(error);
    }
  };

  deleteTask = async (request: Request, response: Response, next: NextFunction) => {
    try {
      await this.taskService.deleteTask(request.params.id);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  getAuditLogs = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const auditLogs = await this.taskService.getAuditLogs(request.params.id);
      response.json(auditLogs);
    } catch (error) {
      next(error);
    }
  };
}

