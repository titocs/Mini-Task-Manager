import { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/appError.js";

export const notFoundHandler = (_request: Request, _response: Response, next: NextFunction) => {
  next(new AppError(404, "Route not found"));
};

