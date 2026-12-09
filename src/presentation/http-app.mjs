import { Hono } from "hono";
import { telegramWebhookRouter } from "./telegram-webhook-router.mjs";

export const httpApp = new Hono();

httpApp.get("/info", (c) => c.text("сервер запущен"));
httpApp.route("/telegram", telegramWebhookRouter);

httpApp.notFound((c) =>
  c.json(
    {
      ok: false,
      error: "Not Found",
    },
    404,
  ),
);
