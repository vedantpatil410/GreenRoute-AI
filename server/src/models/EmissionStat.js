import mongoose from "mongoose";

const emissionStatSchema = new mongoose.Schema(
  {
    vehicle_type: { type: String, required: true },
    factor_g_per_km: { type: Number, required: true },
    version: { type: String, default: "v1" }
  },
  { timestamps: true }
);

export default mongoose.model("EmissionStat", emissionStatSchema);
