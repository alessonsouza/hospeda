import { prisma } from "@/lib/prisma";
import { checkDateRangeAvailable } from "./availability.service";
import { calculatePrice, validateBookingRules } from "./pricing.service";
import type { BookingFormData } from "@/lib/validations/booking";
import { sendEmail } from "@/lib/email";
import { getBookingConfirmationEmail } from "@/lib/emails/booking-confirmation";
import { getBookingNotificationEmail } from "@/lib/emails/booking-notification";
import { getBookingStatusEmail } from "@/lib/emails/booking-status";

export interface CreateBookingResult {
  success: boolean;
  booking?: {
    id: string;
    checkIn: Date;
    checkOut: Date;
    total: number;
    status: string;
  };
  error?: string;
  errors?: string[];
}

export async function createBooking(
  tenantId: string,
  data: BookingFormData
): Promise<CreateBookingResult> {
  // Buscar propriedade
  const property = await prisma.property.findUnique({
    where: { id: data.propertyId },
    include: {
      tenant: true,
    },
  });

  if (!property) {
    return { success: false, error: "Propriedade não encontrada" };
  }

  if (property.tenantId !== tenantId) {
    return { success: false, error: "Propriedade não pertence a este tenant" };
  }

  if (!property.isActive || !property.isPublished) {
    return { success: false, error: "Propriedade não está disponível" };
  }

  // Validar regras de reserva
  const rulesValidation = await validateBookingRules(
    data.propertyId,
    data.checkIn,
    data.checkOut,
    data.guests
  );

  if (!rulesValidation.valid) {
    return { success: false, errors: rulesValidation.errors };
  }

  // Verificar disponibilidade
  const availability = await checkDateRangeAvailable(
    data.propertyId,
    data.checkIn,
    data.checkOut
  );

  if (!availability.available) {
    return {
      success: false,
      error: "As datas selecionadas não estão disponíveis",
    };
  }

  // Calcular preço
  const pricing = await calculatePrice(
    data.propertyId,
    data.checkIn,
    data.checkOut,
    data.guests
  );

  if (!pricing) {
    return { success: false, error: "Erro ao calcular preço" };
  }

  // Criar reserva
  try {
    const booking = await prisma.booking.create({
      data: {
        tenantId,
        propertyId: data.propertyId,
        guestName: data.guestName,
        guestEmail: data.guestEmail,
        guestPhone: data.guestPhone,
        guestDocument: data.guestDocument,
        checkIn: data.checkIn,
        checkOut: data.checkOut,
        nights: pricing.nights,
        guests: data.guests,
        nightlyRate: pricing.averageNightlyRate,
        subtotal: pricing.subtotal,
        cleaningFee: pricing.cleaningFee,
        extraGuestFee: pricing.extraGuestFee,
        discount: pricing.discount,
        total: pricing.total,
        notes: data.notes,
        status: "pending",
        paymentStatus: "pending",
      },
    });

    // Send confirmation email to guest
    const guestEmail = getBookingConfirmationEmail({
      guestName: data.guestName,
      propertyName: property.name,
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      guests: data.guests,
      totalPrice: pricing.total,
      bookingId: booking.id,
      ownerPhone: property.tenant.ownerPhone || undefined,
    });
    sendEmail({
      to: data.guestEmail,
      subject: guestEmail.subject,
      html: guestEmail.html,
    }).catch((err) => console.error("Error sending guest email:", err));

    // Send notification email to owner
    if (property.tenant.ownerEmail) {
      const ownerEmail = getBookingNotificationEmail({
        ownerName: property.tenant.ownerName || "Proprietario",
        propertyName: property.name,
        guestName: data.guestName,
        guestEmail: data.guestEmail,
        guestPhone: data.guestPhone,
        checkIn: data.checkIn,
        checkOut: data.checkOut,
        guests: data.guests,
        totalPrice: pricing.total,
        bookingId: booking.id,
        notes: data.notes || undefined,
      });
      sendEmail({
        to: property.tenant.ownerEmail,
        subject: ownerEmail.subject,
        html: ownerEmail.html,
      }).catch((err) => console.error("Error sending owner email:", err));
    }

    return {
      success: true,
      booking: {
        id: booking.id,
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
        total: booking.total,
        status: booking.status,
      },
    };
  } catch (error) {
    console.error("Erro ao criar reserva:", error);
    return { success: false, error: "Erro ao criar reserva" };
  }
}

export async function getBookingById(bookingId: string, tenantId: string) {
  return prisma.booking.findFirst({
    where: {
      id: bookingId,
      tenantId,
    },
    include: {
      property: {
        include: {
          images: {
            where: { isCover: true },
            take: 1,
          },
        },
      },
      tenant: {
        select: {
          name: true,
          ownerEmail: true,
          ownerPhone: true,
          pixKey: true,
          pixKeyType: true,
        },
      },
    },
  });
}

export async function confirmBooking(
  bookingId: string,
  tenantId: string
): Promise<{ success: boolean; error?: string }> {
  const booking = await prisma.booking.findFirst({
    where: {
      id: bookingId,
      tenantId,
    },
    include: {
      property: true,
      tenant: true,
    },
  });

  if (!booking) {
    return { success: false, error: "Reserva não encontrada" };
  }

  if (booking.status !== "pending") {
    return { success: false, error: "Reserva não pode ser confirmada" };
  }

  await prisma.booking.update({
    where: { id: bookingId },
    data: {
      status: "confirmed",
      paymentStatus: "paid",
      paidAt: new Date(),
    },
  });

  // Send status email to guest
  const statusEmail = getBookingStatusEmail({
    guestName: booking.guestName,
    propertyName: booking.property.name,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    totalPrice: booking.total,
    bookingId: booking.id,
    status: "confirmed",
    ownerPhone: booking.tenant.ownerPhone || undefined,
  });
  sendEmail({
    to: booking.guestEmail,
    subject: statusEmail.subject,
    html: statusEmail.html,
  }).catch((err) => console.error("Error sending status email:", err));

  return { success: true };
}

export async function cancelBooking(
  bookingId: string,
  tenantId: string,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  const booking = await prisma.booking.findFirst({
    where: {
      id: bookingId,
      tenantId,
    },
    include: {
      property: true,
      tenant: true,
    },
  });

  if (!booking) {
    return { success: false, error: "Reserva não encontrada" };
  }

  if (!["pending", "confirmed"].includes(booking.status)) {
    return { success: false, error: "Reserva não pode ser cancelada" };
  }

  await prisma.booking.update({
    where: { id: bookingId },
    data: {
      status: "cancelled",
      cancelledAt: new Date(),
      cancellationReason: reason,
    },
  });

  // Send cancellation email to guest
  const statusEmail = getBookingStatusEmail({
    guestName: booking.guestName,
    propertyName: booking.property.name,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    totalPrice: booking.total,
    bookingId: booking.id,
    status: "cancelled",
  });
  sendEmail({
    to: booking.guestEmail,
    subject: statusEmail.subject,
    html: statusEmail.html,
  }).catch((err) => console.error("Error sending cancellation email:", err));

  return { success: true };
}
