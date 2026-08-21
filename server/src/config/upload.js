// ─────────────────────────────────────────────────
//  src/config/upload.js
//  Reusable Multer upload factory
// ─────────────────────────────────────────────────

import multer from "multer";
import path   from "path";
import fs     from "fs";
import { fileURLToPath } from "url";
import ApiError from "../utils/ApiError.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const IMAGE_MIME = /^image\/(jpeg|jpg|png|gif|webp)$/;
const IMAGE_EXT  = /\.(jpeg|jpg|png|gif|webp)$/i;

const PDF_MIME   = /application\/pdf/;
const PDF_EXT    = /\.pdf$/i;

/**
 * Creates a Multer instance that stores uploaded files on disk
 * under src/uploads/<subfolder>/.
 *
 * @param {string} subfolder        - Subdirectory name inside src/uploads/
 * @param {number} [maxMB=15]       - Maximum file size in megabytes
 * @param {"image"|"pdf"|"any"} [type="image"] - File type validation filter
 * @returns {multer.Multer}
 */
const createUploader = (subfolder, maxMB = 15, type = "image") => {
  const uploadDir = path.join(__dirname, "..", "uploads", subfolder);

  // Ensure the directory exists at startup
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
      const ext    = path.extname(file.originalname).toLowerCase();
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${unique}${ext}`);
    },
  });

  const fileFilter = (_req, file, cb) => {
    if (type === "pdf") {
      const mimeOk = PDF_MIME.test(file.mimetype);
      const extOk  = PDF_EXT.test(file.originalname);
      if (mimeOk && extOk) return cb(null, true);
      return cb(new ApiError(400, "Only PDF documents (.pdf) are allowed for regulations."));
    }

    if (type === "image") {
      const mimeOk = IMAGE_MIME.test(file.mimetype);
      const extOk  = IMAGE_EXT.test(file.originalname);
      if (mimeOk && extOk) return cb(null, true);
      return cb(new ApiError(400, "Only image files (jpeg, png, gif, webp) are allowed."));
    }

    // "any"
    cb(null, true);
  };

  return multer({
    storage,
    fileFilter,
    limits: { fileSize: maxMB * 1024 * 1024 },
  });
};

export default createUploader;
