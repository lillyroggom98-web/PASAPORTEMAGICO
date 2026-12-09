import nodemailer from 'nodemailer';

const { SMTP_HOST, SMTP_PORT = 587, SMTP_USER, SMTP_PASS, CORREO_DE } = process.env;
const transporte = SMTP_HOST
  ? nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT), secure: Number(SMTP_PORT) === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } })
  : null;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export async function enviarCorreo(para, asunto, html) {
  if (!transporte || !para || para.endsWith('.invalid')) return false;
  try {
    await transporte.sendMail({ from: CORREO_DE || SMTP_USER, to: para, subject: asunto, html });
    return true;
  } catch (e) {
    console.error('No se pudo enviar el correo:', e.message);
    return false;
  }
}

export const bienvenida = (nombre) =>
  `<div style="font-family:Arial,sans-serif;max-width:480px"><h2 style="color:#1D4A8C">¡Bienvenido a Pasaporte Mágico, ${esc(nombre)}!</h2>
<p>Tu cuenta ya está lista. Visita los lugares de los Pueblos Mágicos, pide el código al encargado y recolecta sellos para ganar regalos.</p>
<p style="color:#666;font-size:13px">Si no creaste esta cuenta, ignora este mensaje.</p></div>`;
