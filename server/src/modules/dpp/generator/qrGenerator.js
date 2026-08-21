// ─────────────────────────────────────────────────
//  src/modules/dpp/generator/qrGenerator.js
//  Local QR code generator for Digital Product Passport
// ─────────────────────────────────────────────────

import QRCode from "qrcode";
import path   from "path";
import fs     from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Generates a PNG QR code image containing the Passport ID / verification URL and saves it to disk.
 *
 * @param {string} passportId - Unique passport identifier (e.g. DPP-2026-000001)
 * @returns {Promise<string>} Relative file path (e.g. /uploads/dpp/DPP-2026-000001.png)
 */
export const generateQRCodeImage = async (passportId) => {
  const uploadDir = path.join(__dirname, "..", "..", "..", "uploads", "dpp");

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const filename = `${passportId}.png`;
  const filePath = path.join(uploadDir, filename);

  // Payload content encoded in the QR code (e.g. verification endpoint URL)
  const qrPayload = process.env.CLIENT_ORIGIN
    ? `${process.env.CLIENT_ORIGIN}/dpp/verify/${passportId}`
    : `https://easitex.com/dpp/verify/${passportId}`;

  await QRCode.toFile(filePath, qrPayload, {
    color: {
      dark: "#0F172A",
      light: "#FFFFFF",
    },
    width: 300,
    margin: 2,
  });

  return `/uploads/dpp/${filename}`;
};
