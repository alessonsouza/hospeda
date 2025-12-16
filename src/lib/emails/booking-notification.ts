import { formatCurrency, formatDate } from "@/lib/email";

interface BookingNotificationEmailData {
  ownerName: string;
  propertyName: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  totalPrice: number;
  bookingId: string;
  notes?: string;
}

export function getBookingNotificationEmail(
  data: BookingNotificationEmailData
): { subject: string; html: string } {
  const subject = `Nova Reserva - ${data.propertyName}`;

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
    .header h1 { color: #2563eb; margin: 0; font-size: 24px; }
    .header p { color: #666; margin: 8px 0 0; }
    .badge { display: inline-block; background: #fef3c7; color: #92400e; padding: 4px 12px; border-radius: 16px; font-size: 14px; font-weight: 600; margin-bottom: 16px; }
    .section { background: #f9fafb; border-radius: 8px; padding: 24px; margin: 24px 0; }
    .section h2 { margin: 0 0 16px; font-size: 18px; color: #333; }
    .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
    .detail-row:last-child { border-bottom: none; }
    .detail-label { color: #666; }
    .detail-value { font-weight: 600; color: #333; }
    .guest-info { background: #eff6ff; border-radius: 8px; padding: 24px; margin: 24px 0; }
    .guest-info h2 { margin: 0 0 16px; font-size: 18px; color: #1e40af; }
    .total { background: #2563eb; color: white; padding: 16px 24px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; margin: 24px 0; }
    .total-label { font-size: 16px; }
    .total-value { font-size: 24px; font-weight: 700; }
    .notes { background: #fefce8; border-radius: 8px; padding: 16px; margin: 24px 0; border-left: 4px solid #eab308; }
    .notes h3 { margin: 0 0 8px; color: #854d0e; font-size: 16px; }
    .notes p { margin: 0; color: #713f12; }
    .actions { text-align: center; margin: 32px 0; }
    .button { display: inline-block; background: #2563eb; color: white; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; }
    .footer { text-align: center; margin-top: 32px; padding-top: 24px; border-top: 1px solid #e5e7eb; color: #666; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="header">
        <span class="badge">Nova Reserva</span>
        <h1>${data.propertyName}</h1>
        <p>Voce recebeu uma nova solicitacao de reserva</p>
      </div>

      <p>Ola ${data.ownerName},</p>
      <p>Uma nova reserva foi feita para sua propriedade. Veja os detalhes abaixo:</p>

      <div class="section">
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
          <span class="detail-label">Hospedes</span>
          <span class="detail-value">${data.guests} pessoa(s)</span>
        </div>
      </div>

      <div class="guest-info">
        <h2>Informacoes do Hospede</h2>
        <div class="detail-row">
          <span class="detail-label">Nome</span>
          <span class="detail-value">${data.guestName}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Email</span>
          <span class="detail-value">${data.guestEmail}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Telefone</span>
          <span class="detail-value">${data.guestPhone}</span>
        </div>
      </div>

      ${
        data.notes
          ? `
      <div class="notes">
        <h3>Observacoes do Hospede</h3>
        <p>${data.notes}</p>
      </div>
      `
          : ""
      }

      <div class="total">
        <span class="total-label">Valor Total</span>
        <span class="total-value">${formatCurrency(data.totalPrice)}</span>
      </div>

      <div class="actions">
        <p style="color: #666; margin-bottom: 16px;">Acesse o painel para confirmar ou gerenciar esta reserva</p>
      </div>

      <div class="footer">
        <p>Esta e uma notificacao automatica do sistema de reservas.</p>
        <p style="margin-top: 16px; color: #999;">Hospeda - Sistema de Reservas</p>
      </div>
    </div>
  </div>
</body>
</html>
  `.trim();

  return { subject, html };
}
