const getEnv = (name) => {
  if (typeof Deno !== "undefined") {
    return Deno.env.get(name) ?? undefined;
  }

  if (typeof process !== "undefined") {
    return process.env[name];
  }

  return undefined;
};

export const config = {
  telegramToken: getEnv("TELEGRAM_TOKEN"),
  telegramWebhookSecret: getEnv("TELEGRAM_WEBHOOK_SECRET"),
  telegramWebhookUrl: getEnv("TELEGRAM_WEBHOOK_URL"),
  weatherApiKey: getEnv("WEATHER_API_KEY"),
  databaseUrl: getEnv("SUPABASE_DB_URL"),
  port: Number(getEnv("PORT") ?? 3002),
};
