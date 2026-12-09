export const config = {
  telegramToken: process.env.TELEGRAM_TOKEN,
  telegramWebhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET,
  weatherApiKey: process.env.WEATHER_API_KEY,
  port: Number(process.env.PORT ?? 3002),
  webhookUrl: process.env.WEBHOOK_URL,
};
