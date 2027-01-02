import { createClient } from "jsr:@supabase/supabase-js@2";
import { config } from "../config.mjs";

const supabase = createClient(
  config.supabaseUrl,
  config.supabaseServiceRoleKey,
);

export const getTelegramMessages = async ({
  chatId,
  userId,
  username,
  from,
  to,
  limit,
  offset,
} = {}) => {
  let query = supabase.from("telegram_messages").select("*");

  if (chatId !== undefined) query = query.eq("telegram_chat_id", chatId);
  if (userId !== undefined) query = query.eq("telegram_user_id", userId);
  if (username !== undefined) query = query.eq("username", username);
  if (from !== undefined) query = query.gte("sent_at", from);
  if (to !== undefined) query = query.lte("sent_at", to);

  const { data, error } = await query
    .order("sent_at")
    .order("id")
    .range(offset, offset + limit - 1);

  if (error) {
    throw new Error(`Failed to fetch telegram messages: ${error.message}`);
  }

  return data;
};
