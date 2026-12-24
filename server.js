require("dotenv").config();

const express = require("express");
require("express-async-errors");
const mongoose = require("mongoose");
const session = require("express-session");
const flash = require("connect-flash");
const methodOverride = require("method-override");
const path = require("path");
const MongoStore = require("connect-mongo");
const Image = require("./models/Image");

const app = express();

// Connect to MongoDB Atlas.
const db = mongoose.connect(process.env.MONGODB_URI);
db.then(() => console.log("Connected to MongoDB"))
  .catch((error) => console.error("MongoDB connection error:", error.message));
app.set("trust proxy", 1);

// EJS is used to create pages from reusable templates.
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(methodOverride("_method"));

app.use(session({
  secret: process.env.SESSION_SECRET || "change-this-development-secret",
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ clientPromise: db.then(m => m.connection.getClient()) }),
  cookie: { secure: "auto", maxAge: 7 * 24 * 60 * 60 * 1000 }
}));
app.use(flash());

// Block form posts that come from other websites (CSRF protection).
app.use((req, res, next) => {
  const origin = req.get("origin");
  if (req.method === "GET" || !origin || origin.endsWith("//" + req.get("host"))) return next();
  res.sendStatus(403);
});

// Make login details and messages available to every EJS page.
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.messages = req.flash();
  next();
});

// Wardrobe photos are stored in MongoDB and are visible only to their owner.
app.get("/images/:id", async (req, res) => {
  const image = req.session.user && await Image.findOne({ _id: req.params.id, owner: req.session.user.id }).catch(() => null);
  if (!image) return res.sendStatus(404);
  res.set("Cache-Control", "private, max-age=86400").type(image.type).send(image.data);
});

app.use("/", require("./routes/authRoutes"));
app.use("/", require("./routes/smartRoutes"));
app.use("/look", require("./routes/shareRoutes"));
app.use("/wardrobe", require("./routes/wardrobeRoutes"));
app.use("/outfits", require("./routes/outfitRoutes"));
app.use("/admin", require("./routes/adminRoutes"));

app.get("/", (req, res) => {
  res.render("home", { title: "StyleSync" });
});

app.use((req, res) => {
  res.status(404).render("404", { title: "Page not found" });
});

app.use((error, req, res, next) => {
  if (error.name === "CastError") return res.status(404).render("404", { title: "Page not found" });
  console.error(error);

  res.status(500).send("Something went wrong. Please go back and try again.");
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`StyleSync is running at http://localhost:${PORT}`));
}
module.exports = app;
