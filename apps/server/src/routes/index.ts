import { Router } from "express";
import { healthRouter } from "./health.routes.js";
import { internalRouter } from "./internal.routes.js";

const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/internal", internalRouter);

export { apiRouter };
