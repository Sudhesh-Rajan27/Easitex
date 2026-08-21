// ─────────────────────────────────────────────────
//  src/modules/dpp/generator/passportGenerator.js
//  Passport ID & Orchestrator Generator
// ─────────────────────────────────────────────────

import DigitalProductPassport from "../model.js";
import { mapToPassportData }   from "./schemaMapper.js";
import { generateQRCodeImage } from "./qrGenerator.js";

/**
 * Generates a unique Passport ID string.
 * Format: DPP-YYYY-XXXXXX (e.g. DPP-2026-000001)
 *
 * @returns {Promise<string>}
 */
export const generateUniquePassportId = async () => {
  const year = new Date().getFullYear();
  const count = await DigitalProductPassport.countDocuments();
  const sequence = String(count + 1).padStart(6, "0");
  let passportId = `DPP-${year}-${sequence}`;

  // Ensure uniqueness
  let counter = 1;
  while (await DigitalProductPassport.exists({ passportId })) {
    passportId = `DPP-${year}-${String(count + 1 + counter).padStart(6, "0")}`;
    counter++;
  }

  return passportId;
};

/**
 * Orchestrates Digital Product Passport generation.
 *
 * @param {object} userInput
 * @param {object} assessment
 * @param {object} lcaReport
 * @param {Array<object>} regulations
 * @returns {Promise<{ passportId: string, qrCode: string, passportData: object }>}
 */
export const buildPassportPayload = async (
  userInput,
  assessment,
  lcaReport,
  regulations = []
) => {
  const passportId = await generateUniquePassportId();
  const passportData = mapToPassportData(userInput, assessment, lcaReport, regulations);
  const qrCode = await generateQRCodeImage(passportId);

  return {
    passportId,
    qrCode,
    passportData,
  };
};
