import axios from "axios";

export const getDirections = async ({ origin, destination, mode = "driving" }) => {
  // OSRM profiles
  const profile =
    mode === "walking" ? "foot" : mode === "cycling" ? "bike" : "driving";

  const coords = `${origin.lon},${origin.lat};${destination.lon},${destination.lat}`;
  const url = `https://router.project-osrm.org/route/v1/${profile}/${coords}`;

  const { data } = await axios.get(url, {
    params: {
      overview: "full",
      geometries: "geojson",
      alternatives: true
    }
  });

  if (!data || !data.routes || data.routes.length === 0) {
    throw new Error("No routes returned from OSRM");
  }

  return data.routes.map((r) => ({
    distance: r.distance,   // meters
    duration: r.duration,   // seconds
    geometry: r.geometry    // GeoJSON LineString
  }));
};
