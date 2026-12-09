import { config } from "../config.mjs";

const baseApi = "https://api.weatherapi.com/v1";

export const weatherApi = {
  async current(city) {
    const apiKey = config.weatherApiKey;

    if (!apiKey) {
      const error = new Error("WEATHER_API_KEY is not configured");
      error.code = "CONFIGURATION_ERROR";
      throw error;
    }

    const params = new URLSearchParams({
      key: apiKey,
      q: city,
      lang: "ru",
    });
    const response = await fetch(`${baseApi}/current.json?${params}`);
    const result = await response.json();

    if (!response.ok) {
      const error = new Error(
        result.error?.message ?? "WeatherAPI request failed",
      );
      error.status = response.status;
      error.code = result.error?.code;
      throw error;
    }

    return result;
  },
};
