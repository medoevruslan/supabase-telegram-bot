const presentMessage = (row) => ({
  id: row.id,
  telegramMessageId: row.telegram_message_id,
  telegramChatId: row.telegram_chat_id,
  message: row.message,
  sentAt: new Date(row.sent_at).toISOString(),
  telegramUserId: row.telegram_user_id,
  username: row.username,
  firstName: row.first_name,
  lastName: row.last_name,
  createdAt: new Date(row.created_at).toISOString(),
  updatedAt: new Date(row.updated_at).toISOString(),
});

export const messagesPresenter = {
  present({ messages, limit, offset }) {
    return {
      ok: true,
      count: messages.length,
      limit,
      offset,
      messages: messages.map(presentMessage),
    };
  },

  presentError(error) {
    return { ok: false, error };
  },
};
