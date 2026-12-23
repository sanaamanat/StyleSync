const express = require("express");
const User = require("../models/User");
const ClothingItem = require("../models/ClothingItem");
const Outfit = require("../models/Outfit");
const { isLoggedIn, isAdmin } = require("../middleware/auth");
const router = express.Router();

router.get("/", isLoggedIn, isAdmin, async (req, res) => {
  const [users, itemCount, outfitCount] = await Promise.all([
    User.find().select("name email role createdAt").sort({ createdAt: -1 }),
    ClothingItem.countDocuments(),
    Outfit.countDocuments()
  ]);
  res.render("admin/index", { title: "Admin dashboard", users, itemCount, outfitCount });
});

router.post("/users/:id/delete", isLoggedIn, isAdmin, async (req, res) => {
  if (req.params.id === req.session.user.id) {
    req.flash("error", "You cannot delete your own admin account.");
    return res.redirect("/admin");
  }
  await User.findByIdAndDelete(req.params.id);
  await ClothingItem.deleteMany({ owner: req.params.id });
  await require("../models/Image").deleteMany({ owner: req.params.id });
  await Outfit.deleteMany({ owner: req.params.id });
  req.flash("success", "User and their wardrobe data deleted.");
  res.redirect("/admin");
});

module.exports = router;
