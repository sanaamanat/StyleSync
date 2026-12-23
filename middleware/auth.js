// These helpers protect pages that require a signed-in user.
function isLoggedIn(req, res, next) {
  if (req.session.user) return next();
  req.flash("error", "Please log in first.");
  res.redirect("/login");
}

function isAdmin(req, res, next) {
  if (req.session.user && req.session.user.role === "admin") return next();
  req.flash("error", "Administrator access is required.");
  res.redirect("/");
}

module.exports = { isLoggedIn, isAdmin };
