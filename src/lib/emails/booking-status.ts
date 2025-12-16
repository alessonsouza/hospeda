import { formatCurrency, formatDate } from "@/lib/email";

interface BookingStatusEmailData {
  guestName: string;
  propertyName: string;
  checkIn: Date;
  checkOut: Date;
  totalPrice: number;
  bookingId: string;
  status: "confirmed" | "cancelled";
  ownerPhone?: string;
}

export function getBookingStatusEmail(
  data: BookingStatusEmailData
): { subject: string; html: string } {
  const isConfirmed = data.status === "confirmed";
  const statusText = isConfirmed ? "Confirmada" : "Cancelada";
  const statusColor = isConfirmed ? "#16a34a" : "#dc2626";
  const statusBg = isConfirmed ? "#dcfce7" : "#fee2e2";

  const subject = `Reserva ${statusText} - ${data.propertyName}`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f5f5f5; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .card { background: white; border-radius: 8px; padding: 32px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .header { text-align: center; margin-bottom: 32px; }
    .status-badge { display: inline-block; background: ${statusBg}; color: ${statusColor}; padding: 8px 24px; border-radius: 24px; font-size: 18px; font-weight: 700; margin-bottom: 16px; }
    .header h1 { color: #333; margin: 16px 0 0; font-size: 24px; }
    .header p { color: #666; margin: 8px 0 0; }
    .details { background: #f9fafb; border-radius: 8px; padding: 24px; margin: 24px 0; }
    .details h2 { margin: 0 0 16px; font-size: 18px; color: #333; }
    .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
    .detail-row:last-child { border-bottom: none; }
    .detail-label { color: #666; }
    .detail-value { font-weight: 600; color: #333; }
    .message { padding: 24px; margin: 24px 0; border-radius: 8px; background: ${statusBg}; border-left: 4px solid ${statusColor}; }
    .message p { margin: 0; color: ${statusColor}; }
    .footer { text-align: center; margin-top: 32px; padding-top: 24px; border-top: 1px solid #e5e7eb; color: #666; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="header">
        <span class="status-badge">${statusText}</span>
        <h1>${data.propertyName}</h1>
        <p>Atualizacao do status da sua reserva</p>
      </div>

      <p>Ola ${data.guestName},</p>

      ${
        isConfirmed
          ? `
      <p>Temos o prazer de informar que sua reserva foi <strong>confirmada</strong>!</p>
      <div class="message">
        <p><strong>Sua reserva esta garantida.</strong> O proprietario entrara em contato para fornecer as instrucoes de acesso e detalhes do pagamento.</p>
      </div>
      `
          : `
      <p>Infelizmente, sua reserva foi <strong>cancelada</strong>.</p>
      <div class="message">
        <p>Se voce tiver duvidas sobre o cancelamento, entre em contato com o proprietario.</p>
      </div>
      `
      }

      <div class="details">
        <h2>Detalhes da Reserva</h2>
        <div class="detail-row">
          <span class="detail-label">Codigo</span>
          <span class="detail-value">${data.bookingId.slice(-8).toUpperCase()}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Check-in</span>
          <span class="detail-value">${formatDate(data.checkIn)}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Check-out</span>
          <span class="detail-value">${formatDate(data.checkOut)}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Valor Total</span>
          <span class="detail-value">${formatCurrency(data.totalPrice)}</span>
        </div>
      </div>

      ${
        isConfirmed && data.ownerPhone
          ? `
      <div style="background: #fef3c7; border-radius: 8px; padding: 16px; margin: 24px 0;">
        <p style="margin: 0; color: #92400e;"><strong>Contato do proprietario:</strong> ${data.ownerPhone}</p>
      </div>
      `
          : ""
      }

      <div class="footer">
        <p>Esta e uma notificacao automatica. Por favor, nao responda a este email.</p>
        <p style="margin-top: 16px; color: #999;">Hospeda - Sistema de Reservas</p>
      </div>
    </div>
  </div>
</body>
</html>
  `.trim();

  return { subject, html };
}
