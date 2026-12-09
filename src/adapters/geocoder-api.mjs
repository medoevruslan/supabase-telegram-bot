const baseApi = "https://nominatim.openstreetmap.org/search";

export const geocoderApi = {
  async search(query) {
    const params = new URLSearchParams({ q: query, format: "jsonv2", limit: "1" });
    const response = await fetch(`${baseApi}?${params}`, {
      headers: { Accept: "application/json", "User-Agent": "ai-engineer-telegram-bot/1.0" },
    });

    if (!response.ok) {
      const error = new Error("Geocoder request failed");
      error.status = response.status;
      throw error;
    }

    const result = await response.json();
    if (!result[0]) return null;

    return { latitude: Number(result[0].lat), longitude: Number(result[0].lon) };
  },
};
