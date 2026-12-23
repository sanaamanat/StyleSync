const mongoose = require("mongoose");

const clothingItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  color: { type: String, required: true },
  season: { type: String, default: "All seasons" },
  imageUrl: { type: String, default: "" },
  notes: { type: String, default: "" },
  favourite: { type: Boolean, default: false },
  wearCount: { type: Number, default: 0 },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

module.exports = mongoose.model("ClothingItem", clothingItemSchema);
