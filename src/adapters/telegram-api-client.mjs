import { config } from "../config.mjs";

export const telegramApiClient = {
  token: config.telegramToken,
  get baseApi() {
    return `https://api.telegram.org/bot${this.token}`;
  },

  async getUpdates({ offset, limit, timeout, allowedUpdates } = {}) {
    const token = this.token;

    if (!token) {
      throw new Error("TELEGRAM_TOKEN is not configured");
    }

    const params = new URLSearchParams();
    if (offset !== undefined) params.set("offset", String(offset));
    if (limit !== undefined) params.set("limit", String(limit));
    if (timeout !== undefined) params.set("timeout", String(timeout));
    if (allowedUpdates !== undefined) {
      params.set("allowed_updates", JSON.stringify(allowedUpdates));
    }

    const query = params.toString();
    const response = await fetch(
      `${this.baseApi}/getUpdates${query ? `?${query}` : ""}`,
    );
    const result = await response.json();

    if (!response.ok || !result.ok) {
      throw new Error(
        result.description ?? `Telegram API error (${response.status})`,
      );
    }

    return result;
  },

  async message(chatId, message) {
    const token = this.token;
    if (!token) {
      throw new Error("TELEGRAM_TOKEN is not configured");
    }

    if (chatId === undefined || chatId === null || chatId === "") {
      throw new Error("chatId is required");
    }

    if (typeof message !== "string") {
      throw new TypeError("message must be a string");
    }

    const response = await fetch(`${this.baseApi}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: message }),
    });

    const result = await response.json();
    if (!response.ok || !result.ok) {
      throw new Error(
        result.description ?? `Telegram API error (${response.status})`,
      );
    }

    return result;
  },

  async setHook(
    url,
    { token = this.token, secretToken = config.telegramWebhookSecret } = {},
  ) {
    if (!token) {
      throw new Error("TELEGRAM_TOKEN is not configured");
    }

    if (!url) {
      throw new Error("Webhook URL is required");
    }

    if (!secretToken) {
      throw new Error("TELEGRAM_WEBHOOK_SECRET is not configured");
    }

    const response = await fetch(`${this.baseApi}/setWebhook`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        url,
        ...(secretToken ? { secret_token: secretToken } : {}),
      }),
    });

    const result = await response.json();
    if (!response.ok || !result.ok) {
      throw new Error(
        result.description ?? `Telegram API error (${response.status})`,
      );
    }

    return result;
  },
};
