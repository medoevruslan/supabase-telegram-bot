const isMissingConfigValue = (value) =>
  value === undefined ||
  value === null ||
  (typeof value === "string" && value.trim() === "") ||
  (typeof value === "number" && Number.isNaN(value));

export const validateConfig = (config) => {
  const missingFields = Object.entries(config)
    .filter(([, value]) => isMissingConfigValue(value))
    .map(([field]) => field);

  if (missingFields.length > 0) {
    throw new Error(
      `Missing configuration values: ${missingFields.join(", ")}`,
    );
  }

  return config;
};
