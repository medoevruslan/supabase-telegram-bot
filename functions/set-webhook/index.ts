// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js@^2.120.0/edge-runtime.d.ts";
import { withSupabase } from "jsr:@supabase/server@^1";

export default {
  fetch: withSupabase({ auth: "none" }, async (req) => {
    if (req.method !== "POST") {
      return Response.json(
        { ok: false, error: "Method not allowed" },
        { status: 405, headers: { Allow: "POST" } },
      );
    }

    const telegramToken = Deno.env.get("TELEGRAM_TOKEN");
    const webhookSecret = Deno.env.get("TELEGRAM_WEBHOOK_SECRET");

    if (!telegramToken) {
      return Response.json(
        { ok: false, error: "TELEGRAM_TOKEN is not configured" },
        { status: 500 },
      );
    }

    if (!webhookSecret) {
      return Response.json(
        { ok: false, error: "TELEGRAM_WEBHOOK_SECRET is not configured" },
        { status: 500 },
      );
    }

    const webhookUrl = Deno.env.get("TELEGRAM_WEBHOOK_URL");

    if (typeof webhookUrl !== "string" || !webhookUrl.trim()) {
      return Response.json(
        {
          ok: false,
          error: "TELEGRAM_WEBHOOK_URL is not configured",
        },
        { status: 400 },
      );
    }

    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${telegramToken}/setWebhook`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          url: webhookUrl.trim(),
          { secret_token: webhookSecret }}),
        }),
      },
    );

    const result = await telegramResponse.json();

    return Response.json(result, { status: telegramResponse.status });
  }),
};
