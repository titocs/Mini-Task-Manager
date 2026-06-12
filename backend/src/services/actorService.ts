import { ActorRepository } from "../repositories/actorRepository.js";

export class ActorService {
  constructor(private readonly actorRepository: ActorRepository) {}

  async getActors() {
    return this.actorRepository.findAll();
  }
}

