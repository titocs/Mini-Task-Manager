import { NextFunction, Request, Response } from "express";
import { ActorService } from "../services/actorService.js";

export class ActorController {
  constructor(private readonly actorService: ActorService) {}

  getActors = async (_request: Request, response: Response, next: NextFunction) => {
    try {
      const actors = await this.actorService.getActors();
      response.json(actors);
    } catch (error) {
      next(error);
    }
  };
}

