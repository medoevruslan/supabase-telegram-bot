// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js@^2.120.0/edge-runtime.d.ts";
import { withSupabase } from "jsr:@supabase/server@^1";
import { getMessagesUseCase } from "../../src/application/use-cases/get-messages-use-case.mjs";
import { getMessagesRequestParser } from "../../src/presentation/http/get-messages-request-parser.mjs";
import { messagesPresenter } from "../../src/presentation/http/messages-presenter.mjs";

export default {
  fetch: withSupabase({ auth: "none" }, async (req) => {
    const { params, error } = getMessagesRequestParser.parse(req.url);

    if (error) {
      return Response.json(messagesPresenter.presentError(error), {
        status: 400,
      });
    }

    const body = await getMessagesUseCase.execute(params);

    return Response.json(body);
  }),
};
