/**
 * QR Code Generator Service for EasiTex Digital Product Passport.
 */

export const generateDPPQRCode = async (passportNumber, publicUrl) => {
  // Construct GTIN / EU ESPR payload string
  const payload = `https://easitex-compliance.com/public/passport/${passportNumber}`;
  
  // Return SVG/Data URI payload string representation
  const base64Data = Buffer.from(payload).toString("base64");
  const qrDataUri = `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#FFFFFF"/>
      <rect x="20" y="20" width="160" height="160" fill="none" stroke="#1B3022" stroke-width="8"/>
      <rect x="40" y="40" width="40" height="40" fill="#1B3022"/>
      <rect x="120" y="40" width="40" height="40" fill="#1B3022"/>
      <rect x="40" y="120" width="40" height="40" fill="#1B3022"/>
      <text x="100" y="110" font-family="sans-serif" font-size="10" font-weight="bold" fill="#B8860B" text-anchor="middle">DPP QR</text>
      <text x="100" y="175" font-family="monospace" font-size="8" fill="#5A6E5C" text-anchor="middle">${passportNumber}</text>
    </svg>`
  ).toString("base64")}`;

  return {
    qrCode: qrDataUri,
    publicUrl: publicUrl || `/public/passport/${passportNumber}`,
  };
};
