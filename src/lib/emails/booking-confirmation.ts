import { formatCurrency, formatDate } from "@/lib/email";

interface BookingConfirmationEmailData {
  guestName: string;
  propertyName: string;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  totalPrice: number;
  bookingId: string;
  ownerPhone?: string;
  ownerEmail?: string;
}

export function getBookingConfirmationEmail(
  data: BookingConfirmationEmailData
): { subject: string; html: string } {
  const subject = `Reserva Confirmada - ${data.propertyName}`;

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
    .header h1 { color: #16a34a; margin: 0; font-size: 24px; }
    .header p { color: #666; margin: 8px 0 0; }
    .details { background: #f9fafb; border-radius: 8px; padding: 24px; margin: 24px 0; }
    .details h2 { margin: 0 0 16px; font-size: 18px; color: #333; }
    .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
    .detail-row:last-child { border-bottom: none; }
    .detail-label { color: #666; }
    .detail-value { font-weight: 600; color: #333; }
    .total { background: #16a34a; color: white; padding: 16px 24px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; margin: 24px 0; }
    .total-label { font-size: 16px; }
    .total-value { font-size: 24px; font-weight: 700; }
    .footer { text-align: center; margin-top: 32px; padding-top: 24px; border-top: 1px solid #e5e7eb; color: #666; font-size: 14px; }
    .contact { background: #fef3c7; border-radius: 8px; padding: 16px; margin: 24px 0; }
    .contact h3 { margin: 0 0 8px; color: #92400e; font-size: 16px; }
    .contact p { margin: 0; color: #78350f; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="header">
        <h1>Reserva Confirmada!</h1>
        <p>Obrigado por escolher ${data.propertyName}</p>
      </div>

      <p>Ola ${data.guestName},</p>
      <p>Sua reserva foi recebida com sucesso. Abaixo estao os detalhes:</p>

      <div class="details">
        <h2>Detalhes da Reserva</h2>
        <div class="detail-row">
          <span class="detail-label">Codigo da Reserva</span>
          <span class="detail-value">${data.bookingId.slice(-8).toUpperCase()}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Propriedade</span>
          <span class="detail-value">${data.propertyName}</span>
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
          <span class="detail-label">Hospedes</span>
          <span class="detail-value">${data.guests} pessoa(s)</span>
        </div>
      </div>

      <div class="total">
        <span class="total-label">Total a Pagar</span>
        <span class="total-value">${formatCurrency(data.totalPrice)}</span>
      </div>

      <div class="contact">
        <h3>Proximo passo</h3>
        <p>Aguarde o contato do proprietario para confirmar o pagamento e receber as instrucoes de acesso.</p>
        ${data.ownerPhone ? `<p style="margin-top: 8px;">Telefone: ${data.ownerPhone}</p>` : ""}
      </div>

      <div class="footer">
        <p>Esta e uma confirmacao automatica. Por favor, nao responda a este email.</p>
        <p style="margin-top: 16px; color: #999;">Hospeda - Sistema de Reservas</p>
      </div>
    </div>
  </div>
</body>
</html>
  `.trim();

  return { subject, html };
}
