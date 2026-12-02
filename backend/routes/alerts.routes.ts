import { Router } from "express";
import { authMiddleware } from "../Middlewares/auth.middleware";
import {
  createPriceAlert,
  getPriceAlerts,
  deletePriceAlert,
  triggerPriceAlert,
} from "../controllers/alerts.controller";

const priceAlertsRouter = Router();

priceAlertsRouter.use(authMiddleware);

priceAlertsRouter.post("/", createPriceAlert);
priceAlertsRouter.get("/", getPriceAlerts);
priceAlertsRouter.post("/:id/trigger", triggerPriceAlert);
priceAlertsRouter.delete("/:id", deletePriceAlert);

export default priceAlertsRouter;