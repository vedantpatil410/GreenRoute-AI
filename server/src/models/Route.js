// server/src/models/Route.js
import mongoose from "mongoose";

const routeSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    origin: {
      type: String,
      required: true
    },
    destination: {
      type: String,
      required: true
    },
    mode: {
      type: String,
      default: "driving"
    },
    distance_km: {
      type: Number,
      required: true
    },
    duration_min: {
      type: Number,
      required: true
    },
    co2_g: {
      type: Number,
      required: true
    },
    weather: {
      temp_c: { type: Number, default: null },
      condition: { type: String, default: null }
    },
    // GeoJSON LineString (optional)
    geometry: {
      type: {
        type: String,
        default: "LineString"
      },
      coordinates: {
        type: Array,
        default: []
      }
    }
  },
  { timestamps: true }
);

export default mongoose.model("Route", routeSchema);
