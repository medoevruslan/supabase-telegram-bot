const formatHint =
  "Формат: /convert <сумма> <из валюты> <в валюту>\nНапример: /convert 100 USD EUR";

const formatNumber = (value, maximumFractionDigits) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits,
    useGrouping: true,
  }).format(value);

const formatConverted = ({
  amount,
  fromCurrency,
  toCurrency,
  date,
  rate,
}) => {
  const convertedAmount = amount * rate;

  return `💱 ${formatNumber(amount, 4)} ${fromCurrency} = ${formatNumber(convertedAmount, 4)} ${toCurrency}\nКурс на ${date}: 1 ${fromCurrency} = ${formatNumber(rate, 5)} ${toCurrency}`;
};

export const currencyMessages = {
  formatConverted,
  invalidRequest: () => `🤔 Не понял запрос.\n${formatHint}`,
  unknownCurrency: (currency) =>
    `❌ Не знаю такую валюту (${currency}).\n${formatHint}`,
  serviceUnavailable: () =>
    "⚠️ Сервис курсов сейчас недоступен, попробуй позже.",
};
