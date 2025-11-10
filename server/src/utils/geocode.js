import axios from "axios";

// Try "lat,lon" direct
const parseLatLon = (q) => {
  if (!q) return null;
  const parts = q.split(",").map((s) => s.trim());
  if (parts.length === 2) {
    const lat = parseFloat(parts[0]);
    const lon = parseFloat(parts[1]);
    if (!Number.isNaN(lat) && !Number.isNaN(lon)) return { lat, lon };
  }
  return null;
};

export const geocode = async (query) => {
  const parsed = parseLatLon(query);
  if (parsed) return parsed;

  const url = "https://nominatim.openstreetmap.org/search";
  const { data } = await axios.get(url, {
    params: { format: "json", q: query, limit: 1 },
    headers: {
      "User-Agent": "greenroute-student-project"
    }
  });

  if (!data || data.length === 0) {
    throw new Error("Geocoding failed for query: " + query);
  }

  const item = data[0];
  return {
    lat: parseFloat(item.lat),
    lon: parseFloat(item.lon)
  };
};
