import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

export class JsonFileRepository<T> {
  constructor(private readonly filePath: string) {}

  async read(): Promise<T> {
    const rawContent = await readFile(this.filePath, "utf-8");
    return JSON.parse(rawContent) as T;
  }

  async write(data: T): Promise<void> {
    const directory = path.dirname(this.filePath);
    const tempFilePath = `${this.filePath}.tmp`;

    await mkdir(directory, { recursive: true });
    await writeFile(tempFilePath, JSON.stringify(data, null, 2), "utf-8");
    await rename(tempFilePath, this.filePath);
  }
}

