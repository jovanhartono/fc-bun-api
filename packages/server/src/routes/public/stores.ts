import { Hono } from "hono";

import { getActiveStores } from "@/modules/stores/store.service";
import { success } from "@/utils/http";

const app = new Hono().get("/", async (c) =>
  c.json(success(await getActiveStores()))
);

export default app;
