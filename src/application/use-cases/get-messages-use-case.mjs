import { getTelegramMessages } from "../../adapters/telegram-messages-repository.mjs";
import { messagesPresenter } from "../../presentation/http/messages-presenter.mjs";

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

export const getMessagesUseCase = {
  async execute({ chatId, userId, username, from, to, limit, offset } = {}) {
    const normalizedLimit = Math.min(limit ?? DEFAULT_LIMIT, MAX_LIMIT);
    const normalizedOffset = offset ?? 0;

    const messages = await getTelegramMessages({
      chatId,
      userId,
      username,
      from,
      to,
      limit: normalizedLimit,
      offset: normalizedOffset,
    });

    return messagesPresenter.present({
      messages,
      limit: normalizedLimit,
      offset: normalizedOffset,
    });
  },
};
