import { JsonFileRepository } from "./jsonFileRepository.js";
import { AuditLog } from "../domain/types.js";

export class AuditLogRepository {
  constructor(private readonly repository: JsonFileRepository<AuditLog[]>) {}

  async findByTaskId(taskId: string): Promise<AuditLog[]> {
    const auditLogs = await this.repository.read();
    return auditLogs
      .filter((auditLog) => auditLog.taskId === taskId)
      .sort((left, right) => left.createdAt.localeCompare(right.createdAt));
  }

  async create(auditLog: AuditLog): Promise<AuditLog> {
    const auditLogs = await this.repository.read();
    auditLogs.push(auditLog);
    await this.repository.write(auditLogs);
    return auditLog;
  }
}

