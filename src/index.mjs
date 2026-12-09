import { serve } from "@hono/node-server";
import { telegramApiClient } from "./adapters/telegram-api-client.mjs";
import { config } from "./config.mjs";
import { httpApp } from "./presentation/http-app.mjs";
import { validateConfig } from "./utils/validate-config.mjs";

const webhookUrl = config.webhookUrl + "/telegram/webhook";

serve({ fetch: httpApp.fetch, port: config.port }, async () => {
  try {
    console.log(`server started at ${config.port}`);
    const result = await telegramApiClient.setHook(webhookUrl);
    console.log(`Telegram webhook set: ${webhookUrl}`);
    console.log(result);
  } catch (error) {
    console.error("Failed to set Telegram webhook:", error.message);
  }
});
