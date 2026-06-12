import { Router } from "express";
import { TaskController } from "../controllers/taskController.js";

export const createTaskRoutes = (taskController: TaskController) => {
  const router = Router();

  router.get("/", taskController.getTasks);
  router.post("/", taskController.createTask);
  router.patch("/:id/status", taskController.updateTaskStatus);
  router.delete("/:id", taskController.deleteTask);
  router.get("/:id/audit-logs", taskController.getAuditLogs);

  return router;
};

