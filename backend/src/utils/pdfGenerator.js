import PDFDocument from 'pdfkit';

/**
 * Generates a high-quality PDF Bus Pass buffer in memory.
 * Employs PDFKit for customized layout, alignment, color accents, and embedded QR code.
 * 
 * @param {Object} pass - The pass document from MongoDB
 * @param {Object} user - The passenger user document
 * @param {String} qrCodeDataUrl - Base64 Data URL of the pass QR Code
 * @returns {Promise<Buffer>} - Buffer containing the generated PDF
 */
export const generatePassPdf = (pass, user, qrCodeDataUrl) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const chunks = [];

      // Capture PDF stream as chunks
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (err) => reject(err));

      // Colors
      const primaryColor = '#1e3a8a';   // Navy
      const darkColor = '#0f172a';      // Slate-900
      const accentColor = '#3b82f6';    // Blue
      const lightBg = '#f8fafc';        // Slate-50
      const borderTheme = '#e2e8f0';    // Slate-200

      // Add branding header
      doc.rect(0, 0, 595.28, 120).fill(primaryColor);
      
      doc.fillColor('#ffffff')
         .fontSize(24)
         .font('Helvetica-Bold')
         .text('METROLINK TRANSIT SYSTEM', 40, 35);
         
      doc.fontSize(12)
         .font('Helvetica')
         .text('Official Cloud-Based Bus Transit Pass', 40, 68)
         .text(`Issued: ${new Date(pass.createdAt).toLocaleDateString()}`, 40, 85);

      // Card Container background
      doc.rect(40, 150, 515.28, 380)
         .fill(lightBg)
         .strokeColor(borderTheme)
         .lineWidth(1)
         .stroke();

      // Horizontal separator
      doc.moveTo(40, 200)
         .lineTo(555.28, 200)
         .strokeColor(borderTheme)
         .stroke();

      // Pass ID banner
      doc.fillColor(primaryColor)
         .fontSize(14)
         .font('Helvetica-Bold')
         .text(`PASS ID: ${pass.passId}`, 60, 170);

      const statusText = pass.status.toUpperCase();
      doc.fillColor(statusText === 'APPROVED' || statusText === 'ACTIVE' ? '#16a34a' : '#dc2626')
         .text(statusText, 450, 170, { align: 'right', width: 90 });

      // Left Column details (Passenger info)
      doc.fillColor(darkColor).fontSize(10).font('Helvetica-Bold').text('PASSENGER NAME', 60, 230);
      doc.fillColor(darkColor).fontSize(12).font('Helvetica').text(user.name, 60, 245);

      doc.fillColor(darkColor).fontSize(10).font('Helvetica-Bold').text('EMAIL ADDRESS', 60, 280);
      doc.fillColor(darkColor).fontSize(12).font('Helvetica').text(user.email, 60, 295);

      doc.fillColor(darkColor).fontSize(10).font('Helvetica-Bold').text('PASS TYPE', 60, 330);
      doc.fillColor(darkColor).fontSize(12).font('Helvetica').text(pass.passType.toUpperCase(), 60, 345);

      doc.fillColor(darkColor).fontSize(10).font('Helvetica-Bold').text('ROUTE ACCREDITATION', 60, 380);
      doc.fillColor(darkColor).fontSize(12).font('Helvetica').text(pass.route, 60, 395);

      // Right Column (QR Code and dates)
      if (qrCodeDataUrl) {
        // base64 QR code has metadata format "data:image/png;base64,iVBORw..."
        // PDFKit can parse base64 directly as a data URL buffer
        doc.image(qrCodeDataUrl, 380, 220, { width: 140, height: 140 });
      }

      // Validity Info Block (At the bottom of the card)
      doc.rect(60, 440, 475.28, 70)
         .fill('#eff6ff')
         .strokeColor('#bfdbfe')
         .stroke();

      const validFromStr = pass.validFrom ? new Date(pass.validFrom).toLocaleDateString() : 'N/A';
      const validToStr = pass.validTo ? new Date(pass.validTo).toLocaleDateString() : 'N/A';

      doc.fillColor(primaryColor).fontSize(10).font('Helvetica-Bold').text('VALID FROM', 80, 455);
      doc.fillColor(darkColor).fontSize(12).font('Helvetica').text(validFromStr, 80, 475);

      doc.fillColor(primaryColor).fontSize(10).font('Helvetica-Bold').text('VALID UNTIL', 340, 455);
      doc.fillColor(darkColor).fontSize(12).font('Helvetica').text(validToStr, 340, 475);

      // Fine Print
      doc.fillColor('#64748b')
         .fontSize(9)
         .font('Helvetica-Oblique')
         .text('This pass is non-transferable and must be presented alongside a valid ID card on demand.', 40, 560, { align: 'center', width: 515 });

      doc.text('Scanned verification status is stored securely on cloud-based access logs.', 40, 575, { align: 'center', width: 515 });

      // Footer
      doc.fillColor('#94a3b8')
         .fontSize(8)
         .font('Helvetica')
         .text('Metrolink Transit System. All Rights Reserved. Powered by Cloud Solutions.', 40, 780, { align: 'center', width: 515 });

      // Close the document
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

export default generatePassPdf;
