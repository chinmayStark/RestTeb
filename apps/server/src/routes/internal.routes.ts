import { Router } from "express";
import { postEmit } from "../controllers/emit.controller.js";

const internalRouter = Router();

internalRouter.post("/emit", postEmit);

export { internalRouter };
