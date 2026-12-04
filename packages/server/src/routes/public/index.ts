import { Hono } from "hono";

import publicOrdersRoutes from "@/routes/public/orders";
import publicStoresRoutes from "@/routes/public/stores";

const app = new Hono()
  .route("/orders", publicOrdersRoutes)
  .route("/stores", publicStoresRoutes);

export default app;
