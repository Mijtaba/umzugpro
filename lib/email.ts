import crypto from "crypto";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

const algorithm = "aes-256-gcm";

function encryptionKey() {
  const secret = process.env.EMAIL_ENCRYPTION_KEY || process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("EMAIL_ENCRYPTION_KEY oder NEXTAUTH_SECRET fehlt.");
  return crypto.createHash("sha256").update(secret).digest();
}

export function encryptSecret(value: string) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(algorithm, encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64")}.${tag.toString("base64")}.${encrypted.toString("base64")}`;
}

export function decryptSecret(value: string) {
  const [iv, tag, encrypted] = value.split(".");
  if (!iv || !tag || !encrypted) throw new Error("Ungültiges SMTP-Passwortformat.");
  const decipher = crypto.createDecipheriv(algorithm, encryptionKey(), Buffer.from(iv, "base64"));
  decipher.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(encrypted, "base64")), decipher.final()]).toString("utf8");
}

export async function getEmailConfig(companyId: string) {
  const stored = await prisma.emailSettings.findUnique({ where: { companyId } });
  if (stored) {
    return {
      host: stored.smtpHost, port: stored.smtpPort, secure: stored.secure,
      user: stored.smtpUsername, password: decryptSecret(stored.smtpPasswordEncrypted),
      senderName: stored.senderName, senderEmail: stored.senderEmail, source: "company" as const
    };
  }
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 0);
  const user = process.env.SMTP_USERNAME;
  const password = process.env.SMTP_PASSWORD;
  const senderEmail = process.env.SMTP_SENDER_EMAIL;
  if (!host || !port || !user || !password || !senderEmail) return null;
  return {
    host, port, secure: process.env.SMTP_SECURE === "true", user, password,
    senderName: process.env.SMTP_SENDER_NAME || "UmzugPro", senderEmail, source: "environment" as const
  };
}

export function createTransport(config: NonNullable<Awaited<ReturnType<typeof getEmailConfig>>>) {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: { user: config.user, pass: config.password }
  });
}
