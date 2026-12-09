import { usgsEarthquakeApi } from "../../adapters/usgs-earthquake-api.mjs";
import { telegramResponsePresenter } from "../../presentation/telegram/telegram-response-presenter.mjs";
import { resolveEarthquakeSearchArea } from "../earthquake-search-area.mjs";

export const earthquakesUseCase = {
  async execute({ chatId, query }) {
    const normalizedQuery = typeof query === "string" ? query.trim() : "";
    if (!normalizedQuery) {
      const result = { status: "earthquakes_location_missing" };
      await telegramResponsePresenter.present(chatId, result);
      return result;
    }

    try {
      const search = await resolveEarthquakeSearchArea(normalizedQuery);
      if (!search) {
        const result = {
          status: "earthquakes_location_not_found",
          query: normalizedQuery,
        };

        await telegramResponsePresenter.present(chatId, result);
        return result;
      }

      const events = await usgsEarthquakeApi.recent(search.area);
      const result = {
        status: events.length ? "earthquakes_found" : "earthquakes_empty",
        query: search.label,
        events,
      };

      await telegramResponsePresenter.present(chatId, result);
      return result;
    } catch {
      const result = { status: "earthquakes_service_unavailable" };
      await telegramResponsePresenter.present(chatId, result);
      return result;
    }
  },
};
