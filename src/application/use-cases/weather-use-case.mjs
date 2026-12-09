import { weatherApi } from "../../adapters/weather-api.mjs";
import { telegramResponsePresenter } from "../../presentation/telegram/telegram-response-presenter.mjs";

export const weatherUseCase = {
  async execute({ chatId, city }) {
    const normalizedCity = typeof city === "string" ? city.trim() : "";
    if (!normalizedCity) {
      const result = { status: "weather_city_missing" };
      await telegramResponsePresenter.present(chatId, result);
      return result;
    }

    try {
      const weatherData = await weatherApi.current(normalizedCity);

      const result = {
        status: "weather_received",
        location: {
          name: weatherData.location.name,
          country: weatherData.location.country,
          localtime: weatherData.location.localtime,
        },
        current: {
          condition: weatherData.current.condition.text,
          temperature: weatherData.current.temp_c,
          feelsLike: weatherData.current.feelslike_c,
          windKph: weatherData.current.wind_kph,
          humidity: weatherData.current.humidity,
        },
      };

      await telegramResponsePresenter.present(chatId, result);
      return result;
    } catch (error) {
      if (error.code === 1006) {
        const result = { status: "weather_city_not_found", city: normalizedCity };
        await telegramResponsePresenter.present(chatId, result);
        return result;
      }

      const result = { status: "weather_service_unavailable" };
      await telegramResponsePresenter.present(chatId, result);
      return result;
    }
  },
};
