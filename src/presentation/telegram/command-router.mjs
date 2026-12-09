import { convertCurrencyUseCase } from "../../application/use-cases/convert-currency-use-case.mjs";
import { defaultMessageUseCase } from "../../application/use-cases/default-message-use-case.mjs";
import { earthquakesUseCase } from "../../application/use-cases/earthquakes-use-case.mjs";
import { startUseCase } from "../../application/use-cases/start-use-case.mjs";
import { weatherUseCase } from "../../application/use-cases/weather-use-case.mjs";

const getCommand = (text) =>
  text.trim().split(/\s+/)[0]?.toLowerCase().split("@")[0];

const getCurrencyInput = (text) => {
  const [, amount, from, to] = text.trim().split(/\s+/);
  return {
    amount: amount?.replace(",", "."),
    from,
    to,
  };
};

const getTextArgument = (text) => text.trim().split(/\s+/).slice(1).join(" ").trim();

export const telegramCommandRouter = {
  async execute(update) {
    const message = update?.message;
    const text = message?.text;
    const chatId = message?.chat?.id;

    if (chatId === undefined || typeof text !== "string") {
      return null;
    }

    switch (getCommand(text)) {
      case "/start":
        return { chatId, result: await startUseCase.execute({ chatId, name: message.from?.first_name }) };
      case "/convert":
        return { chatId, result: await convertCurrencyUseCase.execute({ chatId, ...getCurrencyInput(text) }) };
      case "/weather":
        return { chatId, result: await weatherUseCase.execute({ chatId, city: getTextArgument(text) }) };
      case "/earthquakes":
        return { chatId, result: await earthquakesUseCase.execute({ chatId, query: getTextArgument(text) }) };
      default:
        return { chatId, result: await defaultMessageUseCase.execute({ chatId }) };
    }
  },
};
