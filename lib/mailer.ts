import "server-only";
import nodemailer from "nodemailer";

export async function sendMail(to: string, subject: string, text: string, html: string): Promise<boolean> {
  if (!process.env.SMTP_HOST) {
    console.warn(`[mail] SMTP not configured. Email to ${to} — ${subject}\n${text}`);
    return false;
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  await transporter.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to, subject, text, html });
  return true;
}
