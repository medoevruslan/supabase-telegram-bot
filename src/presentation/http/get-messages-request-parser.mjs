const INTEGER_PARAMS = [
  { name: "chat_id", key: "chatId", min: Number.MIN_SAFE_INTEGER },
  { name: "user_id", key: "userId", min: Number.MIN_SAFE_INTEGER },
  { name: "limit", key: "limit", min: 1 },
  { name: "offset", key: "offset", min: 0 },
];

const DATE_PARAMS = ["from", "to"];

export const getMessagesRequestParser = {
  parse(url) {
    const searchParams = new URL(url).searchParams;
    const params = {};

    for (const { name, key, min } of INTEGER_PARAMS) {
      const raw = searchParams.get(name);
      if (raw === null) continue;

      const value = Number(raw);
      if (!Number.isInteger(value) || value < min) {
        return { error: `Invalid ${name}` };
      }
      params[key] = value;
    }

    for (const name of DATE_PARAMS) {
      const raw = searchParams.get(name);
      if (raw === null) continue;

      if (Number.isNaN(Date.parse(raw))) {
        return { error: `Invalid ${name}` };
      }
      params[name] = raw;
    }

    const username = searchParams.get("username");
    if (username !== null) {
      params.username = username;
    }

    return { params };
  },
};
