import { Router } from "express";
import Feedback from "../models/Feedback.js";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const { user_id, route_id, rating, notes } = req.body;
    if (!user_id || !route_id || !rating) {
      return res.status(400).json({ message: "Missing fields" });
    }
    const fb = await Feedback.create({ user_id, route_id, rating, notes });
    return res.status(201).json(fb);
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
});

export default router;
