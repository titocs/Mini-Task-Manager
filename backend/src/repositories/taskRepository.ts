import { JsonFileRepository } from "./jsonFileRepository.js";
import { Task } from "../domain/types.js";

export class TaskRepository {
  constructor(private readonly repository: JsonFileRepository<Task[]>) {}

  async findAll(): Promise<Task[]> {
    return this.repository.read();
  }

  async findById(id: string): Promise<Task | undefined> {
    const tasks = await this.repository.read();
    return tasks.find((task) => task.id === id);
  }

  async create(task: Task): Promise<Task> {
    const tasks = await this.repository.read();
    tasks.push(task);
    await this.repository.write(tasks);
    return task;
  }

  async update(updatedTask: Task): Promise<Task> {
    const tasks = await this.repository.read();
    const nextTasks = tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task));
    await this.repository.write(nextTasks);
    return updatedTask;
  }

  async delete(id: string): Promise<void> {
    const tasks = await this.repository.read();
    const nextTasks = tasks.filter((task) => task.id !== id);
    await this.repository.write(nextTasks);
  }
}

