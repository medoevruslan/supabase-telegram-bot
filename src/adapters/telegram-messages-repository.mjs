import pg from "npm:pg";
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
  const conditions = [];
  const values = [];

  const addCondition = (column, operator, value) => {
    if (value === undefined) return;
    values.push(value);
    conditions.push(`${column} ${operator} $${values.length}`);
  };

  addCondition("telegram_chat_id", "=", chatId);
  addCondition("telegram_user_id", "=", userId);
  addCondition("username", "=", username);
  addCondition("sent_at", ">=", from);
  addCondition("sent_at", "<=", to);

  const where = conditions.length ? `where ${conditions.join(" and ")}` : "";

  values.push(limit, offset);
  const sql = `select * from telegram_messages ${where} order by sent_at, id limit $${
    values.length - 1
  } offset $${values.length}`;

  const client = new pg.Client({ connectionString: config.databaseUrl });
  await client.connect();

  try {
    const result = await client.query(sql, values);
    return result.rows;
  } finally {
    await client.end();
  }
};
