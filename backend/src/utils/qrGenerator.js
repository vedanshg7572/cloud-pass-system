import QRCode from 'qrcode';
import jwt from 'jsonwebtoken';

/**
 * Generates a signed verification token and returns its QR code representation.
 * The payload is cryptographically signed using JWT to prevent pass counterfeiting.
 */
export const generateSignedQrCode = async (passDetails) => {
  const secret = process.env.JWT_ACCESS_SECRET || 'super_secret_access_token_key_123456789_abcdef';
  
  // Create secure verification token
  const verificationPayload = {
    passId: passDetails.passId,
    userId: passDetails.userId,
    passType: passDetails.passType,
    route: passDetails.route,
    validTo: passDetails.validTo,
  };

  const verificationToken = jwt.sign(verificationPayload, secret);

  // Generate QR Code data URL (base64 PNG) containing the verification token
  const qrCodeDataUrl = await QRCode.toDataURL(verificationToken, {
    errorCorrectionLevel: 'H', // High error correction to allow scanning even if slightly damaged/smudged
    margin: 2,
    color: {
      dark: '#1e293b',  // slate-800
      light: '#ffffff', // white
    },
  });

  return {
    verificationToken,
    qrCodeDataUrl,
  };
};

export default generateSignedQrCode;
