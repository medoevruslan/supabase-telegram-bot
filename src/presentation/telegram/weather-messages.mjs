const formatHint =
  "Формат: /weather <город>\nНапример: /weather Минск";

const formatWeather = ({ location, current }) =>
  `🌤 ${location.name}, ${location.country} (${location.localtime})\n${current.condition}, ${current.temperature}°C (ощущается как ${current.feelsLike}°C)\nВетер ${current.windKph} км/ч, влажность ${current.humidity}%`;

export const weatherMessages = {
  formatWeather,
  cityMissing: () => `🤔 Не указан город.\n${formatHint}`,
  cityNotFound: (city) =>
    `❌ Не нашёл город «${city}».\n${formatHint}`,
  serviceUnavailable: () =>
    "⚠️ Сервис погоды сейчас недоступен, попробуй позже.",
};
