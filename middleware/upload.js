const multer = require("multer");
const Image = require("../models/Image");
const allowed = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
// Vercel cannot save files to disk, so photos are kept in memory and saved to MongoDB.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 4 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => allowed.has(file.mimetype) ? cb(null, true) : cb(new Error("Please upload a JPG, PNG, WEBP or GIF image.")) });
async function saveImage(file, owner) {
  const image = await Image.create({ data: file.buffer, type: file.mimetype, owner });
  return `/images/${image._id}`;
}
async function removeUploadedImage(path) {
  if (path && path.startsWith("/images/")) await Image.findByIdAndDelete(path.split("/").pop()).catch(e => console.error(e.message));
}
module.exports = { upload, saveImage, removeUploadedImage };
