import nodemailer from 'nodemailer';

const isSmtpConfigured = 
  process.env.EMAIL_HOST && 
  process.env.EMAIL_USER && 
  process.env.EMAIL_PASS && 
  process.env.EMAIL_USER !== 'mock_user';

let transporter;

if (isSmtpConfigured) {
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT || '587', 10),
    secure: process.env.EMAIL_PORT === '465', // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
} else {
  console.warn('Warning: SMTP credentials not configured. Using console-logger fallback for emails.');
}

/**
 * Sends notification emails. Works in production SMTP and fallback mock log styles.
 * 
 * @param {String} to - Recipient email
 * @param {String} subject - Email subject
 * @param {String} html - HTML email body
 * @param {String} text - Text email body fallback
 */
export const sendNotificationEmail = async ({ to, subject, html, text }) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@cloudbuspass.com',
    to,
    subject,
    text,
    html,
  };

  if (isSmtpConfigured) {
    try {
      const info = await transporter.sendMail(mailOptions);
      console.log(`Email successfully sent: ${info.messageId}`);
      return info;
    } catch (error) {
      console.error(`SMTP Email Transmission Failure: ${error.message}`);
      // Don't throw, let application flow continue even if email fails
      return null;
    }
  } else {
    // Elegant development mock output
    console.log('\n=================== SIMULATED OUTBOX ===================');
    console.log(`FROM:    ${mailOptions.from}`);
    console.log(`TO:      ${mailOptions.to}`);
    console.log(`SUBJECT: ${mailOptions.subject}`);
    console.log('-------------------- CONTENT --------------------');
    console.log(text || html.replace(/<[^>]*>/g, '').trim());
    console.log('========================================================\n');
    return { mockSent: true, timestamp: new Date() };
  }
};

/**
 * Send Pass Application Submitted Email
 */
export const sendPassAppliedEmail = async (user, pass) => {
  return sendNotificationEmail({
    to: user.email,
    subject: `Bus Pass Application Submitted - Pass ID: ${pass.passId}`,
    text: `Hello ${user.name},\n\nYour application for a ${pass.passType} bus pass (${pass.duration}) has been received and is currently under review by our administration team.\n\nPass Details:\n- Pass ID: ${pass.passId}\n- Route: ${pass.route}\n- Duration: ${pass.duration}\n- Fare: $${pass.price.toFixed(2)}\n- Status: Pending\n\nWe will notify you once your application status changes.\n\nRegards,\nMetrolink Transit Team`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #1e3a8a; margin-bottom: 20px;">Transit Pass Application Received</h2>
        <p>Hello <strong>${user.name}</strong>,</p>
        <p>Your application for a <strong>${pass.passType}</strong> bus pass (<strong>${pass.duration}</strong>) has been received and is currently under review by our administration team.</p>
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #0f172a;">Application Summary:</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 6px 0; color: #64748b;">Pass ID:</td><td style="font-weight: bold;">${pass.passId}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;">Accreditation:</td><td style="font-weight: bold;">${pass.route}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;">Duration:</td><td style="font-weight: bold;">${pass.duration}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;">Calculated Fare:</td><td style="font-weight: bold; color: #1e3a8a;">$${pass.price.toFixed(2)}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;">Current Status:</td><td><span style="background-color: #fef3c7; color: #d97706; padding: 2px 8px; border-radius: 9999px; font-size: 12px; font-weight: bold;">PENDING</span></td></tr>
          </table>
        </div>
        <p>We will email you as soon as an administrator verifies your application document and updates your pass status.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #94a3b8; text-align: center;">Metrolink Transit System. All rights reserved.</p>
      </div>
    `,
  });
};

/**
 * Send Pass Approved Email with Download Links
 */
export const sendPassApprovedEmail = async (user, pass) => {
  const validFromStr = new Date(pass.validFrom).toLocaleDateString();
  const validToStr = new Date(pass.validTo).toLocaleDateString();

  return sendNotificationEmail({
    to: user.email,
    subject: `CONGRATULATIONS! Bus Pass Approved - Pass ID: ${pass.passId}`,
    text: `Hello ${user.name},\n\nYour application for a ${pass.passType} bus pass (${pass.duration}) has been approved!\n\nPass Details:\n- Pass ID: ${pass.passId}\n- Route: ${pass.route}\n- Valid From: ${validFromStr}\n- Valid Until: ${validToStr}\n\nYou can access your pass details, view the scan QR code, or download your official PDF pass inside your passenger dashboard.\n\nSafe travels,\nMetrolink Transit Team`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #16a34a; margin-bottom: 20px;">Transit Pass Approved! 🎉</h2>
        <p>Hello <strong>${user.name}</strong>,</p>
        <p>Your application for a <strong>${pass.passType}</strong> bus pass (<strong>${pass.duration}</strong>) has been approved by the administrators.</p>
        <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #14532d;">Active Pass Summary:</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 6px 0; color: #14532d;">Pass ID:</td><td style="font-weight: bold; color: #0f172a;">${pass.passId}</td></tr>
            <tr><td style="padding: 6px 0; color: #14532d;">Accreditation:</td><td style="font-weight: bold; color: #0f172a;">${pass.route}</td></tr>
            <tr><td style="padding: 6px 0; color: #14532d;">Validity Period:</td><td style="font-weight: bold; color: #1e3a8a;">${validFromStr} to ${validToStr}</td></tr>
            <tr><td style="padding: 6px 0; color: #14532d;">Current Status:</td><td><span style="background-color: #dcfce7; color: #16a34a; padding: 2px 8px; border-radius: 9999px; font-size: 12px; font-weight: bold;">ACTIVE / APPROVED</span></td></tr>
          </table>
        </div>
        <p>You can access your passenger dashboard to inspect your credentials, display your digital scan QR code, or download your official, print-ready PDF pass.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #94a3b8; text-align: center;">Metrolink Transit System. All rights reserved.</p>
      </div>
    `,
  });
};

/**
 * Send Pass Rejected Email with Reasons
 */
export const sendPassRejectedEmail = async (user, pass, remarks) => {
  return sendNotificationEmail({
    to: user.email,
    subject: `Bus Pass Application Rejected - Pass ID: ${pass.passId}`,
    text: `Hello ${user.name},\n\nWe regret to inform you that your application for a ${pass.passType} bus pass has been rejected.\n\nReason/Remarks:\n${remarks || 'Invalid/unclear verification document uploaded.'}\n\nYou can re-upload your document and resubmit a new pass application inside your dashboard.\n\nRegards,\nMetrolink Transit Team`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #dc2626; margin-bottom: 20px;">Application Status Update: Rejected</h2>
        <p>Hello <strong>${user.name}</strong>,</p>
        <p>We regret to inform you that your application for a <strong>${pass.passType}</strong> bus pass has been rejected by our administration review team.</p>
        <div style="background-color: #fef2f2; border: 1px solid #fecaca; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #7f1d1d;">Rejection Reason & Remarks:</h3>
          <p style="color: #991b1b; font-weight: bold; margin: 5px 0 0 0;">${remarks || 'Verification document uploaded is unclear, expired, or invalid.'}</p>
        </div>
        <p>If you believe this was an error, please ensure you have an official, clear ID uploaded in your profile, and resubmit your application via the passenger panel.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #94a3b8; text-align: center;">Metrolink Transit System. All rights reserved.</p>
      </div>
    `,
  });
};
