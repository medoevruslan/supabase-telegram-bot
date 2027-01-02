import { config } from "../config.mjs";

export const getTelegramMessages = async ({
  chatId,
  userId,
  username,
  from,
  to,
  limit,
  offset,
} = {}) => {
  const query = new URLSearchParams({ select: "*" });

  if (chatId !== undefined) query.append("telegram_chat_id", `eq.${chatId}`);
  if (userId !== undefined) query.append("telegram_user_id", `eq.${userId}`);
  if (username !== undefined) query.append("username", `eq.${username}`);
  if (from !== undefined) query.append("sent_at", `gte.${from}`);
  if (to !== undefined) query.append("sent_at", `lte.${to}`);

  query.append("order", "sent_at.asc,id.asc");
  query.append("limit", String(limit));
  query.append("offset", String(offset));

  const response = await fetch(
    `${config.supabaseUrl}/rest/v1/telegram_messages?${query}`,
    {
      headers: {
        apikey: config.supabaseServiceRoleKey,
        Authorization: `Bearer ${config.supabaseServiceRoleKey}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch telegram messages: ${response.status} ${await response.text()}`,
    );
  }

  return await response.json();
};
