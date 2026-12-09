import { Hono } from "hono";
import { config } from "../config.mjs";
import { telegramCommandRouter } from "./telegram/command-router.mjs";

validateConfig(config);

export const telegramWebhookRouter = new Hono();

telegramWebhookRouter.post("/webhook", async (c) => {
  const expectedSecret = config.telegramWebhookSecret;
  const receivedSecret = c.req.header("X-Telegram-Bot-Api-Secret-Token");

  if (!expectedSecret || receivedSecret !== expectedSecret) {
    return c.json({ ok: false, error: "Unauthorized" }, 401);
  }

  const update = await c.req.json();

  console.log("Telegram update received:", update.update_id ?? "unknown");

  try {
    await telegramCommandRouter.execute(update);
  } catch (error) {
    console.error("Failed to process Telegram update:", error.message);
  }

  return c.json({ ok: true });
});
