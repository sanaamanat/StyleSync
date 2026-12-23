const express = require("express");
const Outfit = require("../models/Outfit");
const Image = require("../models/Image");
const router = express.Router();

// Public, read-only view of an outfit. Only outfits the owner has shared are found.
const find = id => Outfit.findOne({ shareId: String(id) }).populate("items");

router.get("/:shareId", async (req, res) => {
  const outfit = await find(req.params.shareId);
  if (!outfit) return res.status(404).render("404", { title: "Page not found" });
  res.render("look", { title: outfit.name, outfit });
});

// Serves a photo only when it belongs to a piece in that shared outfit.
router.get("/:shareId/photo/:itemId", async (req, res) => {
  const outfit = await find(req.params.shareId);
  const item = outfit?.items.find(i => i.id === req.params.itemId);
  const image = item?.imageUrl.startsWith("/images/") && await Image.findById(item.imageUrl.split("/").pop());
  if (!image) return res.sendStatus(404);
  res.set("Cache-Control", "no-store").type(image.type).send(image.data);
});

module.exports = router;
