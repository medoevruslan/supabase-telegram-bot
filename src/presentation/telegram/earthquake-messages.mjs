const formatHint = "Формат: /earthquakes <материк или локация>\nНапример: /earthquakes Европа";

const formatEvent = (event, index) => {
  const url = event.url ? `\n   ${event.url}` : "";
  const date = event.occurredAt.replace("T", " ").replace(".000Z", " UTC");
  return `${index + 1}. ${event.place} — магнитуда ${event.magnitude}\n   ${date}${url}`;
};

export const earthquakeMessages = {
  formatFound: ({ query, events }) => `🌍 Недавние землетрясения: ${query}\n\n${events.map(formatEvent).join("\n\n")}`,
  locationMissing: () => `🤔 Не указана локация.\n${formatHint}`,
  locationNotFound: (query) => `❌ Не нашёл локацию «${query}».\n${formatHint}`,
  empty: (query) => `ℹ️ За последние 7 дней землетрясений не найдено в «${query}».`,
  serviceUnavailable: () => "⚠️ Сервис землетрясений сейчас недоступен, попробуй позже.",
};
