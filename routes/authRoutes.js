const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { isLoggedIn } = require("../middleware/auth");
const router = express.Router();

router.get("/register", (req, res) => res.render("auth/register", { title: "Create account" }));

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;
    if (!name || !email || !password) {
      req.flash("error", "Please complete all required fields.");
      return res.redirect("/register");
    }
    if (password.length < 6) {
      req.flash("error", "Password must contain at least 6 characters.");
      return res.redirect("/register");
    }
    if (password !== confirmPassword) {
      req.flash("error", "Passwords do not match.");
      return res.redirect("/register");
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.flash("error", "An account with that email already exists.");
      return res.redirect("/register");
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({ name, email, password: hashedPassword });
    req.flash("success", "Account created. You can now log in.");
    res.redirect("/login");
  } catch (error) {
    console.error(error);
    req.flash("error", "Could not create account. Please try again.");
    res.redirect("/register");
  }
});

router.get("/login", (req, res) => res.render("auth/login", { title: "Log in" }));

router.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
      req.flash("error", "Email or password is incorrect.");
      return res.redirect("/login");
    }
    await new Promise((ok, fail) => req.session.regenerate(e => e ? fail(e) : ok()));
    req.session.user = { id: user._id.toString(), name: user.name, email: user.email, role: user.role };
    req.flash("success", `Welcome back, ${user.name}!`);
    res.redirect("/wardrobe");
  } catch (error) {
    console.error(error);
    req.flash("error", "Unable to log in right now.");
    res.redirect("/login");
  }
});

router.post("/logout", isLoggedIn, (req, res) => {
  req.session.destroy(() => res.redirect("/"));
});

router.get("/profile", isLoggedIn, (req, res) =>
  res.render("profile", { title: "My profile" })
);

module.exports = router;
