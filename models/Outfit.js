const mongoose = require("mongoose");

const outfitSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  occasion: { type: String, default: "Casual" },
  plannedDate: { type: Date },
  notes: { type: String, default: "" },
  shareId: { type: String, index: true },
  items: [{ type: mongoose.Schema.Types.ObjectId, ref: "ClothingItem" }],
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

module.exports = mongoose.model("Outfit", outfitSchema);
