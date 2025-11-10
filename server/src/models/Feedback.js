import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    route_id: { type: mongoose.Schema.Types.ObjectId, ref: "Route", required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    notes: { type: String }
  },
  { timestamps: true }
);

export default mongoose.model("Feedback", feedbackSchema);
