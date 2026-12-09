// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js@^2.120.0/edge-runtime.d.ts";
import { withSupabase } from "jsr:@supabase/server@^1";

export default {
  fetch: withSupabase(
    { auth: "none" },
    async (req) => {
      const url = new URL(req.url);
      const message = url.searchParams.get("message");
      return Response.json({ message: `echo:: ${message}` });
    },
  ),
};
