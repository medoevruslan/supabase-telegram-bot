// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js@^2.120.0/edge-runtime.d.ts";
import { withSupabase } from "jsr:@supabase/server@^1";
import { telegramCommandRouter } from "../../src/presentation/telegram/command-router.mjs";

export default {
  fetch: withSupabase(
    { auth: "none" },
    async (req) => {
      const url = new URL(req.url);

      if (!url.pathname.endsWith("/webhook")) {
        return Response.json(
          { ok: false, error: "Not Found" },
          { status: 404 },
        );
      }

      if (req.method !== "POST") {
        return Response.json(
          { ok: false, error: "Method not allowed" },
          { status: 405, headers: { Allow: "POST" } },
        );
      }

      const expectedSecret = Deno.env.get("TELEGRAM_WEBHOOK_SECRET");
      const receivedSecret = req.headers.get(
        "X-Telegram-Bot-Api-Secret-Token",
      );

      if (!expectedSecret || receivedSecret !== expectedSecret) {
        return Response.json(
          { ok: false, error: "Unauthorized" },
          { status: 401 },
        );
      }

      let update;
      try {
        update = await req.json();
      } catch {
        return Response.json(
          { ok: false, error: "Invalid JSON" },
          { status: 400 },
        );
      }

      console.log(
        "Telegram update received:",
        update?.update_id ?? "unknown",
      );

      try {
        await telegramCommandRouter.execute(update);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error("Failed to process Telegram update:", message);
      }

      return Response.json({ ok: true });
    },
  ),
};
