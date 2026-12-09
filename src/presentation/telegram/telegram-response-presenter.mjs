import { telegramApiClient } from "../../adapters/telegram-api-client.mjs";
import { renderTelegramMessage } from "./messages.mjs";

export const telegramResponsePresenter = {
  async present(chatId, result) {
    const message = renderTelegramMessage(result);

    if (message !== null) {
      await telegramApiClient.message(chatId, message);
    }

    return result;
  },
};
