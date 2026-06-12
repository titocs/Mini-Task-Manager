import { JsonFileRepository } from "./jsonFileRepository.js";
import { Actor } from "../domain/types.js";

export class ActorRepository {
  constructor(private readonly repository: JsonFileRepository<Actor[]>) {}

  async findAll(): Promise<Actor[]> {
    return this.repository.read();
  }

  async findById(id: string): Promise<Actor | undefined> {
    const actors = await this.repository.read();
    return actors.find((actor) => actor.id === id);
  }
}

