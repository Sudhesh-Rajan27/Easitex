// ─────────────────────────────────────────────────
//  src/modules/dashboard/rules/certificationRules.js
//  Certification comparison rule engine
// ─────────────────────────────────────────────────

import { thresholds } from "../config/complianceThresholds.js";

/**
 * Compares company certifications against required industry certifications.
 *
 * @param {object} assessment
 * @returns {{ obtainedCertifications: Array<string>, missingCertifications: Array<string> }}
 */
export const evaluateCertifications = (assessment) => {
  const userCerts = (assessment.certifications || []).map((c) => c.trim().toUpperCase());
  const industryKey = (assessment.industry || "GENERAL").toUpperCase();

  const requiredList =
    thresholds.requiredCertifications[industryKey] ||
    thresholds.requiredCertifications.GENERAL;

  const obtainedCertifications = [];
  const missingCertifications  = [];

  // Categorize required certifications
  requiredList.forEach((reqCert) => {
    const normReq = reqCert.toUpperCase();
    const isObtained = userCerts.some(
      (userCert) => userCert === normReq || userCert.includes(normReq) || normReq.includes(userCert)
    );

    if (isObtained) {
      obtainedCertifications.push(reqCert);
    } else {
      missingCertifications.push(reqCert);
    }
  });

  // Include any extra user certifications not in the required list into obtained
  (assessment.certifications || []).forEach((userCert) => {
    if (!obtainedCertifications.some((c) => c.toLowerCase() === userCert.toLowerCase())) {
      obtainedCertifications.push(userCert);
    }
  });

  return {
    obtainedCertifications,
    missingCertifications,
  };
};
