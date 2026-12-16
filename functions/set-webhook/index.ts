// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js@^2.120.0/edge-runtime.d.ts";
import { withSupabase } from "jsr:@supabase/server@^1";
import { config } from "../../src/config.mjs";
import { validateConfig } from "../../src/utils/validate-config.mjs";

validateConfig(config);

export default {
  fetch: withSupabase({ auth: "none" }, async (req) => {
    const telegramToken = config.telegramToken;
    const webhookSecret = config.telegramWebhookSecret;

    const webhookUrl = config.telegramWebhookUrl + "/functions/v1/telegram-bot";

    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${telegramToken}/setWebhook`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          url: webhookUrl.trim(),
          secret_token: webhookSecret,
        }),
      },
    );

    const result = await telegramResponse.json();

    return Response.json(result, { status: telegramResponse.status });
  }),
};
