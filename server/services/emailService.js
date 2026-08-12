import nodemailer from 'nodemailer';

let transporter = null;

const getTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
};

export const sendEmail = async ({ to, subject, html, text }) => {
  const transport = getTransporter();
  if (!transport) {
    console.log(`[Email skipped] To: ${to} | ${subject}`);
    return { skipped: true };
  }

  await transport.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to,
    subject,
    html,
    text,
  });

  return { sent: true };
};

export const sendPasswordResetEmail = async (email, resetUrl) => {
  return sendEmail({
    to: email,
    subject: 'Reset your Mentor AI password',
    text: `Reset your password: ${resetUrl}`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#0f0f12;color:#fff;border-radius:16px;">
        <h2 style="color:#a78bfa;">Mentor AI</h2>
        <p>Click below to reset your password. This link expires in 1 hour.</p>
        <a href="${resetUrl}" style="display:inline-block;margin-top:16px;padding:12px 24px;background:#6366f1;color:#fff;text-decoration:none;border-radius:10px;">Reset Password</a>
      </div>
    `,
  });
};

export const sendReminderEmail = async (email, message) => {
  return sendEmail({
    to: email,
    subject: 'Mentor AI Reminder',
    text: message,
    html: `<div style="font-family:sans-serif;padding:20px;"><p>${message}</p></div>`,
  });
};
