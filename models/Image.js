const mongoose = require("mongoose");
module.exports = mongoose.model("Image", new mongoose.Schema({
  data: Buffer, type: String,
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}));
