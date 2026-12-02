import "server-only";
import nodemailer from "nodemailer";

const configured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD);

const transporter = configured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 465),
      secure: Number(process.env.SMTP_PORT || 465) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    })
  : null;

function layout(title: string, body: string, cta: { label: string; url: string }) {
  return `<!doctype html><html lang="es"><body style="margin:0;background:#fffaf1;font-family:Arial,Helvetica,sans-serif;color:#1d2433">
  <div style="max-width:520px;margin:0 auto;padding:32px 20px">
    <p style="font-weight:800;color:#14284b;font-size:18px;margin:0 0 24px">Mi Plan Jax <span style="color:#5d6677;font-weight:400;font-size:13px">· En Jacksonville</span></p>
    <div style="background:#fff;border:1px solid #e6e8ee;border-radius:16px;padding:28px">
      <h1 style="font-size:22px;color:#14284b;margin:0 0 12px">${title}</h1>
      <p style="font-size:15px;line-height:1.6;margin:0 0 24px">${body}</p>
      <a href="${cta.url}" style="display:inline-block;background:#f5b301;color:#14284b;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:999px">${cta.label}</a>
      <p style="font-size:12px;color:#5d6677;margin:24px 0 0">Si el botón no funciona, copia este enlace en tu navegador:<br>${cta.url}</p>
    </div>
    <p style="font-size:12px;color:#5d6677;text-align:center;margin-top:20px">Si no pediste esto, puedes ignorar este correo.</p>
  </div></body></html>`;
}

async function send(to: string, subject: string, html: string, url: string) {
  if (!transporter) {
    // Sin SMTP configurado (desarrollo): el enlace se muestra en los logs.
    console.warn(`[correo no configurado] Para ${to}: ${subject} → ${url}`);
    return;
  }
  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"Mi Plan Jax" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
  });
}

export function sendVerificationEmail(to: string, name: string, url: string) {
  return send(
    to,
    "Confirma tu correo · Mi Plan Jax",
    layout(
      `¡Hola, ${escapeHtml(name)}! 👋`,
      "Gracias por unirte a Mi Plan Jax. Confirma tu correo para empezar a crear tu plan de negocio.",
      { label: "Confirmar mi correo", url },
    ),
    url,
  );
}

export function sendResetPasswordEmail(to: string, url: string) {
  return send(
    to,
    "Restablece tu contraseña · Mi Plan Jax",
    layout(
      "Restablece tu contraseña",
      "Recibimos una solicitud para cambiar tu contraseña. El enlace vence en 1 hora.",
      { label: "Crear nueva contraseña", url },
    ),
    url,
  );
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
