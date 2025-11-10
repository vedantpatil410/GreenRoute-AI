import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import EmissionStat from "../models/EmissionStat.js";

dotenv.config();

const run = async () => {
  try {
    await connectDB(process.env.MONGO_URI);
    const exists = await EmissionStat.findOne({ vehicle_type: "car" });

    if (!exists) {
      await EmissionStat.create({
        vehicle_type: "car",
        factor_g_per_km: 171,
        version: "v1"
      });
      console.log("✅ Seeded EmissionStat: car -> 171 g/km");
    } else {
      console.log("ℹ️ EmissionStat already exists");
    }

    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
};

run();
