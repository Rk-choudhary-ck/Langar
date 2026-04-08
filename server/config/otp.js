const nodemailer = require('nodemailer');

// ── Email transporter ──────────────────────────────────────
const transporter = nodemailer.createTransport({
  host:   process.env.MAIL_HOST || 'smtp.gmail.com',
  port:   parseInt(process.env.MAIL_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

// ── Generate 6-digit OTP ───────────────────────────────────
const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

// ── Send OTP via Email ─────────────────────────────────────
const sendEmailOTP = async (email, otp) => {
  if (!process.env.MAIL_USER) {
    console.log(`\n📧 DEV MODE — Email OTP for ${email}: ${otp}\n`);
    return { success: true, dev: true };
  }
  await transporter.sendMail({
    from:    process.env.MAIL_FROM || process.env.MAIL_USER,
    to:      email,
    subject: 'Your Guru ka Langar OTP',
    html: `
      <div style="font-family:sans-serif;max-width:400px;margin:auto;padding:32px;border:1px solid #eee;border-radius:12px;">
        <h2 style="color:#FF6B00;margin-bottom:8px;">🪷 Guru ka Langar</h2>
        <p style="color:#444;">Your one-time password is:</p>
        <div style="font-size:36px;font-weight:800;letter-spacing:10px;color:#1A1A2E;padding:16px 0;">${otp}</div>
        <p style="color:#888;font-size:13px;">Valid for 10 minutes. Do not share this with anyone.</p>
      </div>
    `,
  });
  return { success: true };
};

// ── Send OTP via SMS (MSG91 or Twilio) ────────────────────
const sendSmsOTP = async (phone, otp) => {
  // MSG91
  if (process.env.MSG91_AUTH_KEY) {
    const axios = require('axios');
    await axios.post('https://api.msg91.com/api/v5/otp', {
      template_id: process.env.MSG91_TEMPLATE_ID,
      mobile:      `91${phone}`,
      authkey:     process.env.MSG91_AUTH_KEY,
      otp,
    });
    return { success: true };
  }

  // Twilio
  if (process.env.TWILIO_SID) {
    const twilio = require('twilio');
    const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);
    await client.messages.create({
      body: `Your Guru ka Langar OTP is: ${otp}. Valid for 10 minutes.`,
      from: process.env.TWILIO_PHONE,
      to:   `+91${phone}`,
    });
    return { success: true };
  }

  // Dev fallback
  console.log(`\n📱 DEV MODE — SMS OTP for ${phone}: ${otp}\n`);
  return { success: true, dev: true };
};

module.exports = { generateOTP, sendEmailOTP, sendSmsOTP };
