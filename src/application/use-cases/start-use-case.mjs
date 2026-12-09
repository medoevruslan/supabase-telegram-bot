import { telegramResponsePresenter } from "../../presentation/telegram/telegram-response-presenter.mjs";

export const startUseCase = {
  async execute({ chatId, name }) {
    const result = {
      status: "greeting",
      name: typeof name === "string" ? name.trim() || null : null,
    };

    await telegramResponsePresenter.present(chatId, result);
    return result;
  },
};
