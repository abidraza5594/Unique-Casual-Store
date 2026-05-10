import nodemailer from 'nodemailer';

let transporter = null;
function getTransporter() {
  if (transporter) return transporter;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER) return null;
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transporter;
}

export async function sendMail({ to, subject, html, text }) {
  const t = getTransporter();
  if (!t) {
    console.log(`[mailer] No SMTP configured. Would send to ${to}: ${subject}`);
    return { skipped: true };
  }
  return t.sendMail({
    from: process.env.MAIL_FROM || 'Unique Casual <no-reply@uniquecasual.in>',
    to, subject, text, html,
  });
}

const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export function orderConfirmationHtml(order) {
  const items = order.items.map(i => `
    <tr>
      <td style="padding:8px;border-bottom:1px solid #26262b;">${i.name} <span style="color:#888">· Size ${i.size} · Qty ${i.quantity}</span></td>
      <td style="padding:8px;border-bottom:1px solid #26262b;text-align:right">${inr(i.price * i.quantity)}</td>
    </tr>
  `).join('');
  return `
  <div style="font-family:'DM Sans',Arial,sans-serif;background:#0c0c0d;color:#F5F0E8;padding:24px;max-width:640px;margin:auto">
    <h1 style="font-family:'Bebas Neue',Impact,sans-serif;letter-spacing:.18em;color:#C9A84C">Unique Casual</h1>
    <h2 style="margin:0 0 4px">Order placed — #${order.orderNumber}</h2>
    <p style="color:#bbb">Thank you. We'll notify you when it ships.</p>
    <table style="width:100%;border-collapse:collapse;margin-top:16px;font-size:14px">${items}
      <tr><td style="padding:8px;color:#888">Subtotal</td><td style="padding:8px;text-align:right">${inr(order.subtotal)}</td></tr>
      <tr><td style="padding:8px;color:#888">Delivery</td><td style="padding:8px;text-align:right">${inr(order.deliveryCharge)}</td></tr>
      ${order.discount ? `<tr><td style="padding:8px;color:#888">Discount</td><td style="padding:8px;text-align:right">- ${inr(order.discount)}</td></tr>` : ''}
      ${order.tax ? `<tr><td style="padding:8px;color:#888">GST</td><td style="padding:8px;text-align:right">${inr(order.tax)}</td></tr>` : ''}
      <tr><td style="padding:12px 8px;font-weight:bold;color:#C9A84C">Total</td><td style="padding:12px 8px;text-align:right;color:#C9A84C;font-weight:bold;font-size:18px">${inr(order.total)}</td></tr>
    </table>
    <p style="margin-top:24px;color:#bbb;font-size:13px">Payment: ${order.paymentMethod} · Delivering to: ${order.shipping?.line1}, ${order.shipping?.city} ${order.shipping?.pincode}</p>
    <p style="margin-top:24px;color:#888;font-size:12px">Unique Casual — Shop No C4, F260, Sector-19, Airoli, Navi Mumbai 400708 · 07738744275</p>
  </div>
  `;
}

export function passwordResetHtml(name, resetUrl) {
  return `
  <div style="font-family:'DM Sans',Arial,sans-serif;background:#0c0c0d;color:#F5F0E8;padding:24px;max-width:560px;margin:auto">
    <h1 style="font-family:'Bebas Neue',Impact,sans-serif;letter-spacing:.18em;color:#C9A84C">Unique Casual</h1>
    <p>Hi ${name || 'there'},</p>
    <p>You asked to reset your password. The link expires in 1 hour.</p>
    <p style="margin:24px 0"><a href="${resetUrl}" style="background:#C9A84C;color:#070707;padding:14px 24px;text-decoration:none;letter-spacing:.18em;text-transform:uppercase;font-weight:bold">Reset Password</a></p>
    <p style="color:#888;font-size:12px">If you didn't request this, ignore this email.</p>
  </div>
  `;
}
