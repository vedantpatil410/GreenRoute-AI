// server/src/routes/routes.js
import { Router } from "express";
import EmissionStat from "../models/EmissionStat.js";
import RouteModel from "../models/Route.js";
import { geocode } from "../utils/geocode.js";
import { getDirections } from "../utils/directions.js";
import { getWeatherAt } from "../utils/weather.js";

const router = Router();

/**
 * PLAN (Compute, but do not store) routes between origin and destination.
 * POST /api/routes/plan
 */
router.post("/plan", async (req, res) => {
  try {
    const { origin, destination, mode = "driving" } = req.body;
    if (!origin || !destination) {
      return res.status(400).json({ message: "origin and destination required" });
    }

    const orig = await geocode(origin);
    const dest = await geocode(destination);

    const routes = await getDirections({
      origin: { lat: orig.lat, lon: orig.lon },
      destination: { lat: dest.lat, lon: dest.lon },
      mode
    });

    const stat = await EmissionStat.findOne({ vehicle_type: "car" });
    const factor = stat?.factor_g_per_km ?? 171;

    const weather = await getWeatherAt({ lat: dest.lat, lon: dest.lon });

    const results = routes.map((r) => {
      const distance_km = (r.distance ?? 0) / 1000;
      const duration_min = (r.duration ?? 0) / 60;
      const co2_g = Math.round(distance_km * factor);
      return {
        distance_km: Number(distance_km.toFixed(2)),
        duration_min: Number(duration_min.toFixed(2)),
        co2_g,
        weather,
        geometry: r.geometry
      };
    });

    return res.json({ origin: orig, destination: dest, results });
  } catch (e) {
    console.error("PLAN ERROR:", e.response?.data || e.message);
    return res.status(500).json({ message: e.message || "Route planning failed" });
  }
});

/**
 * CREATE – Save a chosen route
 * POST /api/routes
 */
router.post("/", async (req, res) => {
  try {
    const {
      origin,
      destination,
      mode = "driving",
      distance_km,
      duration_min,
      co2_g,
      weather,
      geometry
    } = req.body;

    if (!origin || !destination) {
      return res.status(400).json({ message: "origin and destination are required" });
    }
    if (
      distance_km === undefined ||
      duration_min === undefined ||
      co2_g === undefined
    ) {
      return res
        .status(400)
        .json({ message: "distance_km, duration_min and co2_g are required" });
    }

    const doc = await RouteModel.create({
      user_id: null,
      origin,
      destination,
      mode,
      distance_km: Number(distance_km),
      duration_min: Number(duration_min),
      co2_g: Number(co2_g),
      weather: weather || {},
      geometry: geometry || undefined
    });

    return res.status(201).json(doc);
  } catch (e) {
    console.error("CREATE ROUTE ERROR:", e);
    return res.status(500).json({ message: e.message || "Failed to create route" });
  }
});

/**
 * READ ALL – History list
 * GET /api/routes
 */
router.get("/", async (req, res) => {
  try {
    const { origin, destination } = req.query;
    const filter = {};
    if (origin) filter.origin = { $regex: origin, $options: "i" };
    if (destination) filter.destination = { $regex: destination, $options: "i" };

    const rows = await RouteModel.find(filter).sort({ createdAt: -1 }).limit(100);
    return res.json(rows);
  } catch (e) {
    console.error("LIST ROUTES ERROR:", e.message);
    return res.status(500).json({ message: "Failed to list routes" });
  }
});

/**
 * READ ONE – GET /api/routes/:id
 */
router.get("/:id", async (req, res) => {
  try {
    const route = await RouteModel.findById(req.params.id);
    if (!route) return res.status(404).json({ message: "Route not found" });
    return res.json(route);
  } catch (e) {
    console.error("GET ROUTE ERROR:", e.message);
    return res.status(500).json({ message: "Failed to get route" });
  }
});

/**
 * UPDATE – PUT /api/routes/:id
 */
router.put("/:id", async (req, res) => {
  try {
    const updates = req.body;
    const route = await RouteModel.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true }
    );
    if (!route) return res.status(404).json({ message: "Route not found" });
    return res.json(route);
  } catch (e) {
    console.error("UPDATE ROUTE ERROR:", e.message);
    return res.status(500).json({ message: "Failed to update route" });
  }
});

/**
 * DELETE – DELETE /api/routes/:id
 */
router.delete("/:id", async (req, res) => {
  try {
    const route = await RouteModel.findByIdAndDelete(req.params.id);
    if (!route) return res.status(404).json({ message: "Route not found" });
    return res.json({ message: "Route deleted" });
  } catch (e) {
    console.error("DELETE ROUTE ERROR:", e.message);
    return res.status(500).json({ message: "Failed to delete route" });
  }
});

export default router;
