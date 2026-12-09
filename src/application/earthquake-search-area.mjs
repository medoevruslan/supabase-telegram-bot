import { geocoderApi } from "../adapters/geocoder-api.mjs";

const continents = [
  ["Africa", ["африка", "africa"], -35, 37, -18, 52],
  ["Antarctica", ["антарктида", "antarctica"], -90, -60, -180, 180],
  ["Asia", ["азия", "asia"], 1, 82, 25, 180],
  ["Europe", ["европа", "europe"], 34, 72, -25, 45],
  ["North America", ["северная америка", "north america"], 5, 84, -170, -20],
  ["South America", ["южная америка", "south america"], -56, 13, -82, -34],
  ["Oceania", ["океания", "oceania", "австралия"], -50, 0, 110, 180],
];

export const resolveEarthquakeSearchArea = async (query) => {
  const normalized = query.trim().toLocaleLowerCase();
  const continent = continents.find((item) => item[1].includes(normalized));

  if (continent) {
    return {
      label: query,
      area: {
        type: "bounds",
        minLatitude: continent[2], maxLatitude: continent[3],
        minLongitude: continent[4], maxLongitude: continent[5],
      },
    };
  }

  const coordinates = await geocoderApi.search(query);
  if (!coordinates) return null;

  return { label: query, area: { type: "radius", ...coordinates } };
};
