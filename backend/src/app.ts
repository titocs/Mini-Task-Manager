import cors from "cors";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createActorRoutes } from "./routes/actorRoutes.js";
import { createTaskRoutes } from "./routes/taskRoutes.js";
import { ActorController } from "./controllers/actorController.js";
import { TaskController } from "./controllers/taskController.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFoundHandler } from "./middleware/notFoundHandler.js";
import { JsonFileRepository } from "./repositories/jsonFileRepository.js";
import { ActorRepository } from "./repositories/actorRepository.js";
import { AuditLogRepository } from "./repositories/auditLogRepository.js";
import { TaskRepository } from "./repositories/taskRepository.js";
import { Actor, AuditLog, Task } from "./domain/types.js";
import { ActorService } from "./services/actorService.js";
import { TaskService } from "./services/taskService.js";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const dataDirectory = path.resolve(currentDirectory, "../data");

const taskRepository = new TaskRepository(
  new JsonFileRepository<Task[]>(path.join(dataDirectory, "tasks.json")),
);
const auditLogRepository = new AuditLogRepository(
  new JsonFileRepository<AuditLog[]>(path.join(dataDirectory, "audit-logs.json")),
);
const actorRepository = new ActorRepository(
  new JsonFileRepository<Actor[]>(path.join(dataDirectory, "actors.json")),
);

const taskService = new TaskService(taskRepository, auditLogRepository, actorRepository);
const actorService = new ActorService(actorRepository);

const taskController = new TaskController(taskService);
const actorController = new ActorController(actorService);

export const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);
app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({ ok: true });
});

app.use("/tasks", createTaskRoutes(taskController));
app.use("/actors", createActorRoutes(actorController));

app.use(notFoundHandler);
app.use(errorHandler);

