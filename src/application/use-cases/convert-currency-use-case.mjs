import { frankfurterApi } from "../../adapters/frankfurter-api.mjs";
import { telegramResponsePresenter } from "../../presentation/telegram/telegram-response-presenter.mjs";

export const convertCurrencyUseCase = {
  async execute({ chatId, amount, from, to }) {
    const parsedAmount = Number(amount);
    const fromCurrency = from?.toUpperCase();
    const toCurrency = to?.toUpperCase();

    if (
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0 ||
      !/^[A-Z]{3}$/.test(fromCurrency) ||
      !/^[A-Z]{3}$/.test(toCurrency)
    ) {
      const result = { status: "invalid_request" };
      await telegramResponsePresenter.present(chatId, result);
      return result;
    }

    try {
      const rate =
        fromCurrency === toCurrency
          ? {
              date: new Date().toISOString().slice(0, 10),
              rate: 1,
            }
          : await frankfurterApi.rate(fromCurrency, toCurrency);

      const result = {
        status: "converted",
        amount: parsedAmount,
        fromCurrency,
        toCurrency,
        date: rate.date,
        rate: rate.rate,
      };

      await telegramResponsePresenter.present(chatId, result);
      return result;
    } catch (error) {
      if (error.status === 422) {
        const result = {
          status: "unknown_currency",
          currency: error.currency ?? toCurrency,
        };

        await telegramResponsePresenter.present(chatId, result);
        return result;
      }

      const result = { status: "service_unavailable" };
      await telegramResponsePresenter.present(chatId, result);
      return result;
    }
  },
};
