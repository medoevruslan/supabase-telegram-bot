const baseApi = "https://earthquake.usgs.gov/fdsnws/event/1/query";

export const usgsEarthquakeApi = {
  async recent(area) {
    const endtime = new Date();
    const starttime = new Date(endtime.getTime() - 7 * 24 * 60 * 60 * 1000);
    const params = new URLSearchParams({
      format: "geojson",
      starttime: starttime.toISOString(),
      endtime: endtime.toISOString(),
      orderby: "time",
      limit: "5",
      eventtype: "earthquake",
    });

    if (area.type === "bounds") {
      params.set("minlatitude", String(area.minLatitude));
      params.set("maxlatitude", String(area.maxLatitude));
      params.set("minlongitude", String(area.minLongitude));
      params.set("maxlongitude", String(area.maxLongitude));
    } else {
      params.set("latitude", String(area.latitude));
      params.set("longitude", String(area.longitude));
      params.set("maxradiuskm", "100");
    }

    const response = await fetch(`${baseApi}?${params}`);
    if (!response.ok) throw new Error("USGS earthquake request failed");

    const result = await response.json();
    return (result.features ?? [])
      .map((feature) => ({
        place: feature.properties?.place,
        magnitude: feature.properties?.mag,
        occurredAt: feature.properties?.time
          ? new Date(feature.properties.time).toISOString()
          : null,
        url: feature.properties?.url ?? null,
      }))
      .filter((event) => event.place && typeof event.magnitude === "number" && event.occurredAt)
      .slice(0, 5);
  },
};
