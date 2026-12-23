const express = require("express");
const Outfit = require("../models/Outfit");
const ClothingItem = require("../models/ClothingItem");
const { isLoggedIn } = require("../middleware/auth");
const router = express.Router();

router.use(isLoggedIn);

router.get("/", async (req, res) => {
  const outfits = await Outfit.find({ owner: req.session.user.id }).populate("items").sort({ plannedDate: 1 });
  res.render("outfits/index", { title: "Outfit planner", outfits });
});

router.get("/new", async (req, res) => {
  const items = await ClothingItem.find({ owner: req.session.user.id }).sort({ category: 1 });
  res.render("outfits/form", { title: "Plan an outfit", outfit: null, items });
});

router.post("/", async (req, res) => {
  try {
    const selected = Array.isArray(req.body.items) ? req.body.items : (req.body.items ? [req.body.items] : []);
    const ownedItems = await ClothingItem.find({ _id: { $in: selected }, owner: req.session.user.id });
    await Outfit.create({
      name: req.body.name,
      occasion: req.body.occasion,
      plannedDate: req.body.plannedDate || null,
      notes: req.body.notes,
      items: ownedItems.map(item => item._id),
      owner: req.session.user.id
    });
    req.flash("success", "Your outfit has been saved.");
    res.redirect("/outfits");
  } catch (error) {
    req.flash("error", "Please add an outfit name and try again.");
    res.redirect("/outfits/new");
  }
});

router.get("/:id/edit", async (req, res) => {
  const outfit = await Outfit.findOne({ _id: req.params.id, owner: req.session.user.id });
  if (!outfit) return res.status(404).render("404", { title: "Outfit not found" });
  const items = await ClothingItem.find({ owner: req.session.user.id });
  res.render("outfits/form", { title: "Edit outfit", outfit, items });
});

router.put("/:id", async (req, res) => {
  const selected = Array.isArray(req.body.items) ? req.body.items : (req.body.items ? [req.body.items] : []);
  const ownedItems = await ClothingItem.find({ _id: { $in: selected }, owner: req.session.user.id });
  const outfit = await Outfit.findOneAndUpdate(
    { _id: req.params.id, owner: req.session.user.id },
    {
      name: req.body.name, occasion: req.body.occasion,
      plannedDate: req.body.plannedDate || null, notes: req.body.notes,
      items: ownedItems.map(item => item._id)
    },
    { new: true, runValidators: true }
  );
  if (!outfit) return res.status(404).render("404", { title: "Outfit not found" });
  req.flash("success", "Outfit updated.");
  res.redirect("/outfits");
});

// Turn a public link on or off for one outfit.
router.post("/:id/share", async (req, res) => {
  const outfit = await Outfit.findOne({ _id: req.params.id, owner: req.session.user.id });
  if (outfit) {
    outfit.shareId = outfit.shareId ? undefined : require("crypto").randomBytes(9).toString("base64url");
    await outfit.save();
    req.flash("success", outfit.shareId ? "Public link created." : "Public link turned off.");
  }
  res.redirect("/outfits");
});

router.delete("/:id", async (req, res) => {
  await Outfit.findOneAndDelete({ _id: req.params.id, owner: req.session.user.id });
  req.flash("success", "Outfit deleted.");
  res.redirect("/outfits");
});

module.exports = router;
