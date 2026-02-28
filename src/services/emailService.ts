import resend from "../resend/resend.js";
import { RESEND_API_KEY, RESEND_FROM } from "../config/index.js";
import type { Order } from "../models/Order.js";
import type { OrderItem } from "../models/OrderItem.js";

function formatCents(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",") + " €";
}

/**
 * Bestellbestätigung nach erfolgreicher Zahlung (Webhook).
 * Kein Throw – Fehler werden geloggt, Webhook antwortet trotzdem 200.
 */
export async function sendOrderConfirmation(
  order: Order,
  orderItems: OrderItem[]
): Promise<void> {
  if (!RESEND_API_KEY?.trim()) return;
  const to = order.email?.trim();
  if (!to) {
    console.warn("Order confirmation: no email on order", order.id);
    return;
  }
  const total = formatCents(order.totalCents);
  const rows = orderItems
    .map(
      (i) =>
        `<tr><td>${escapeHtml(i.productName ?? "Artikel")}</td><td>${i.quantity}</td><td>${formatCents(i.priceCents * i.quantity)}</td></tr>`
    )
    .join("");
  const addressLines = [
    order.shippingStreet,
    [order.shippingPostalCode, order.shippingCity].filter(Boolean).join(" "),
    order.shippingCountry,
  ].filter(Boolean);
  const addressBlock = addressLines.length
    ? `<p><strong>Lieferadresse:</strong><br/>${addressLines.map((l) => escapeHtml(String(l))).join("<br/>")}</p>`
    : "";
  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/><title>Bestellbestätigung</title></head>
<body style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 1rem;">
  <h1>Bestellbestätigung – Lost Place Recordings</h1>
  <p>Vielen Dank für deine Bestellung.</p>
  <p><strong>Bestellnummer:</strong> #${order.id}</p>
  ${addressBlock}
  <table style="width:100%; border-collapse: collapse; margin: 1rem 0;">
    <thead>
      <tr style="border-bottom: 2px solid #333;">
        <th style="text-align:left;">Artikel</th>
        <th style="text-align:right;">Menge</th>
        <th style="text-align:right;">Summe</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
    <tfoot>
      <tr style="border-top: 2px solid #333; font-weight: bold;">
        <td colspan="2" style="text-align:right;">Gesamt</td>
        <td style="text-align:right;">${total}</td>
      </tr>
    </tfoot>
  </table>
  <p>Bei Fragen melde dich bei uns.</p>
  <p>— Lost Place Recordings</p>
</body>
</html>`;
  try {
    await resend.emails.send({
      from: RESEND_FROM,
      to: [to],
      subject: `Bestellbestätigung #${order.id} – Lost Place Recordings`,
      html,
    });
  } catch (err) {
    console.error("Order confirmation email failed:", err);
  }
}

/**
 * Versand-Benachrichtigung wenn Admin Status auf "shipped" setzt.
 */
export async function sendShippingNotification(order: Order): Promise<void> {
  if (!RESEND_API_KEY?.trim()) return;
  const to = order.email?.trim();
  if (!to) {
    console.warn("Shipping notification: no email on order", order.id);
    return;
  }
  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/><title>Versand</title></head>
<body style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 1rem;">
  <h1>Deine Bestellung wurde versandt</h1>
  <p>Hallo,</p>
  <p>die Bestellung <strong>#${order.id}</strong> ist auf dem Weg zu dir.</p>
  <p>Bei Fragen melde dich bei uns.</p>
  <p>— Lost Place Recordings</p>
</body>
</html>`;
  try {
    await resend.emails.send({
      from: RESEND_FROM,
      to: [to],
      subject: `Versandbestätigung Bestellung #${order.id} – Lost Place Recordings`,
      html,
    });
  } catch (err) {
    console.error("Shipping notification email failed:", err);
  }
}

function escapeHtml(s: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return s.replace(/[&<>"']/g, (c) => map[c] ?? c);
}
