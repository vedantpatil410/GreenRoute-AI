import { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function RouteMap({ lineString }) {
  useEffect(() => {
    const map = L.map("route-map").setView([20, 77], 4);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    if (lineString && lineString.type === "LineString") {
      const coords = lineString.coordinates.map(([lng, lat]) => [lat, lng]);
      const polyline = L.polyline(coords, { weight: 4 });
      polyline.addTo(map);
      map.fitBounds(polyline.getBounds(), { padding: [20, 20] });
    }

    return () => {
      map.remove();
    };
  }, [lineString]);

  return <div id="route-map" className="map" />;
}
