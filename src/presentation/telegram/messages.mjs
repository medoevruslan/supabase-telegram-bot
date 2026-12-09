import { currencyMessages } from "./currency-messages.mjs";
import { earthquakeMessages } from "./earthquake-messages.mjs";
import { weatherMessages } from "./weather-messages.mjs";

const formatGreeting = (name) =>
  name
    ? `👋 Привет, ${name}! Я умею конвертировать валюты, показывать погоду и искать землетрясения.\nПопробуй, например:\n/convert 100 USD EUR\n/weather Минск\n/earthquakes Европа`
    : "👋 Привет! Я умею конвертировать валюты, показывать погоду и искать землетрясения.\nПопробуй, например:\n/convert 100 USD EUR\n/weather Минск\n/earthquakes Европа";

const formatDefaultHelp = () =>
  "Рад буду помочь, выбери команду:\n/start — приветствие\n/convert <сумма> <из валюты> <в валюту> — конвертация, например /convert 100 USD EUR\n/weather <город> — погода сейчас, например /weather Минск\n/earthquakes <материк или локация> — недавние землетрясения, например /earthquakes Европа";

export const renderTelegramMessage = (result) => {
  switch (result?.status) {
    case "greeting":
      return formatGreeting(result.name);
    case "default_help":
      return formatDefaultHelp();
    case "converted":
      return currencyMessages.formatConverted(result);
    case "invalid_request":
      return currencyMessages.invalidRequest();
    case "unknown_currency":
      return currencyMessages.unknownCurrency(result.currency);
    case "service_unavailable":
      return currencyMessages.serviceUnavailable();
    case "weather_received":
      return weatherMessages.formatWeather(result);
    case "weather_city_missing":
      return weatherMessages.cityMissing();
    case "weather_city_not_found":
      return weatherMessages.cityNotFound(result.city);
    case "weather_service_unavailable":
      return weatherMessages.serviceUnavailable();
    case "earthquakes_found":
      return earthquakeMessages.formatFound(result);
    case "earthquakes_location_missing":
      return earthquakeMessages.locationMissing();
    case "earthquakes_location_not_found":
      return earthquakeMessages.locationNotFound(result.query);
    case "earthquakes_empty":
      return earthquakeMessages.empty(result.query);
    case "earthquakes_service_unavailable":
      return earthquakeMessages.serviceUnavailable();
    default:
      return null;
  }
};
