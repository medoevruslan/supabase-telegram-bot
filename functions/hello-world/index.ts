// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js@^2.120.0/edge-runtime.d.ts";
import { withSupabase } from "jsr:@supabase/server@^1";
console.info("server started");
export default {
  fetch: withSupabase({
    auth: 'none'
  }, async (req, ctx)=>{
    return Response.json({
      message: `Hello rus!`
    });
  })
};
