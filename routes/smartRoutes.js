const express = require("express");
const ClothingItem = require("../models/ClothingItem");
const Outfit = require("../models/Outfit");
const { isLoggedIn } = require("../middleware/auth");
const router = express.Router();

async function getWeather(city) {
  const get = async url => (await fetch(url, { signal: AbortSignal.timeout(4000) })).json();
  const place = (await get(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(city)}`)).results?.[0];
  if (!place) return null;
  const data = await get(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m`);
  return { city: place.name, temp: Math.round(data.current.temperature_2m) };
}

// Prefer favourites and pieces that have been worn least, with a little variety.
const score = i => (i.favourite ? 2 : 0) - Math.min(i.wearCount, 10) + Math.random() * 3;

router.get("/stylist", isLoggedIn, async (req, res) => {
  const city = String(req.query.city || "").trim().slice(0, 60);
  let weather = null, problem = "";
  if (city) {
    weather = await getWeather(city).catch(() => null);
    if (!weather) problem = "Weather is not available for that city. Check the spelling or try again.";
  }
  const t = weather?.temp;
  const seasons = t === undefined ? null : t >= 27 ? ["Summer"] : t >= 17 ? ["Spring", "Autumn"] : ["Winter", "Autumn"];
  const all = await ClothingItem.find({ owner: req.session.user.id });
  const pool = all.filter(i => !seasons || i.season === "All seasons" || seasons.includes(i.season));
  const best = category => pool.filter(i => i.category === category).map(i => [score(i), i]).sort((a, b) => b[0] - a[0])[0]?.[1];
  const top = best("Tops"), bottom = best("Bottoms"), dress = best("Dresses");
  const base = dress && (!(top && bottom) || Math.random() < 0.35) ? [dress] : [top, bottom];
  const picks = [...base, best("Shoes"), t !== undefined && t < 20 ? best("Outerwear") : null, best("Accessories")].filter(Boolean);
  res.render("stylist", { title: "Smart stylist", city, weather, problem, picks });
});

router.get("/insights", isLoggedIn, async (req, res) => {
  const items = await ClothingItem.find({ owner: req.session.user.id }).sort({ wearCount: -1 });
  const count = key => Object.entries(items.reduce((m, i) => {
    const k = String(i[key]).trim().toLowerCase(); m[k] = (m[k] || 0) + 1; return m;
  }, {})).sort((a, b) => b[1] - a[1]).slice(0, 7);
  const worn = items.filter(i => i.wearCount > 0);
  res.render("insights", { title: "Wardrobe insights", total: items.length, worn,
    unworn: items.filter(i => !i.wearCount), categories: count("category"), colors: count("color"),
    usage: items.length ? Math.round(worn.length / items.length * 100) : 0 });
});

router.get("/calendar", isLoggedIn, async (req, res) => {
  const month = /^20\d\d-(0[1-9]|1[0-2])$/.test(req.query.month) ? req.query.month : new Date().toISOString().slice(0, 7);
  const [y, m] = month.split("-").map(Number);
  const start = new Date(Date.UTC(y, m - 1, 1)), end = new Date(Date.UTC(y, m, 1));
  const outfits = await Outfit.find({ owner: req.session.user.id, plannedDate: { $gte: start, $lt: end } });
  const shift = n => new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
  res.render("calendar", { title: "Outfit calendar", outfits, prev: shift(-1), next: shift(1),
    label: start.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }),
    blanks: (start.getUTCDay() + 6) % 7, days: new Date(end - 1).getUTCDate() });
});

module.exports = router;
