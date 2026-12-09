import { telegramResponsePresenter } from "../../presentation/telegram/telegram-response-presenter.mjs";

export const defaultMessageUseCase = {
  async execute({ chatId }) {
    const result = { status: "default_help" };

    await telegramResponsePresenter.present(chatId, result);
    return result;
  },
};
