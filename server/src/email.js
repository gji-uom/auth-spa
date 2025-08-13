import { FRONTEND_ORIGIN } from './config.js';

export async function sendPasswordResetEmail(email, token) {
  const url = `${FRONTEND_ORIGIN}/reset-password?token=${encodeURIComponent(token)}`;
  // For demo, we just log. Swap with nodemailer/sendgrid/etc.
  console.log(`\n[Email -> ${email}] Password reset link: ${url}\n`);
}
