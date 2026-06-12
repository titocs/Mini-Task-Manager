import { Router } from "express";
import { ActorController } from "../controllers/actorController.js";

export const createActorRoutes = (actorController: ActorController) => {
  const router = Router();

  router.get("/", actorController.getActors);

  return router;
};

