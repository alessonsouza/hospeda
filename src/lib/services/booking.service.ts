import { db, property, booking, propertyImage } from "@/db"
import { eq, and } from "drizzle-orm"
import { createId } from "@paralleldrive/cuid2"
import { checkDateRangeAvailable } from "./availability.service"
import { calculatePrice, validateBookingRules } from "./pricing.service"
import type { BookingFormData } from "@/lib/validations/booking"
import { sendEmail } from "@/lib/email"
import { getBookingConfirmationEmail } from "@/lib/emails/booking-confirmation"
import { getBookingNotificationEmail } from "@/lib/emails/booking-notification"
import { getBookingStatusEmail } from "@/lib/emails/booking-status"

export interface CreateBookingResult {
  success: boolean
  booking?: {
    id: string
    checkIn: string
    checkOut: string
    total: number
    status: string
  }
  error?: string
  errors?: string[]
}

export async function createBooking(
  tenantId: string,
  data: BookingFormData
): Promise<CreateBookingResult> {
  // Buscar propriedade
  const propertyResult = await db.query.property.findFirst({
    where: eq(property.id, data.propertyId),
    with: {
      tenant: true,
    },
  })

  if (!propertyResult) {
    return { success: false, error: "Propriedade não encontrada" }
  }

  if (propertyResult.tenantId !== tenantId) {
    return { success: false, error: "Propriedade não pertence a este tenant" }
  }

  if (!propertyResult.isActive || !propertyResult.isPublished) {
    return { success: false, error: "Propriedade não está disponível" }
  }

  // Validar regras de reserva
  const rulesValidation = await validateBookingRules(
    data.propertyId,
    data.checkIn,
    data.checkOut,
    data.guests
  )

  if (!rulesValidation.valid) {
    return { success: false, errors: rulesValidation.errors }
  }

  // Verificar disponibilidade
  const availability = await checkDateRangeAvailable(
    data.propertyId,
    data.checkIn,
    data.checkOut
  )

  if (!availability.available) {
    return {
      success: false,
      error: "As datas selecionadas não estão disponíveis",
    }
  }

  // Calcular preço
  const pricing = await calculatePrice(
    data.propertyId,
    data.checkIn,
    data.checkOut,
    data.guests
  )

  if (!pricing) {
    return { success: false, error: "Erro ao calcular preço" }
  }

  // Criar reserva
  try {
    const now = new Date().toISOString()
    const [newBooking] = await db
      .insert(booking)
      .values({
        id: createId(),
        tenantId,
        propertyId: data.propertyId,
        guestName: data.guestName,
        guestEmail: data.guestEmail,
        guestPhone: data.guestPhone,
        guestDocument: data.guestDocument || null,
        checkIn: data.checkIn.toISOString(),
        checkOut: data.checkOut.toISOString(),
        nights: pricing.nights,
        guests: data.guests,
        nightlyRate: pricing.averageNightlyRate,
        subtotal: pricing.subtotal,
        cleaningFee: pricing.cleaningFee,
        extraGuestFee: pricing.extraGuestFee,
        discount: pricing.discount,
        total: pricing.total,
        notes: data.notes || null,
        status: "pending",
        paymentStatus: "pending",
        createdAt: now,
        updatedAt: now,
      })
      .returning()

    // Send confirmation email to guest
    const guestEmail = getBookingConfirmationEmail({
      guestName: data.guestName,
      propertyName: propertyResult.name,
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      guests: data.guests,
      totalPrice: pricing.total,
      bookingId: newBooking.id,
      ownerPhone: propertyResult.tenant.ownerPhone || undefined,
    })
    sendEmail({
      to: data.guestEmail,
      subject: guestEmail.subject,
      html: guestEmail.html,
    }).catch((err) => console.error("Error sending guest email:", err))

    // Send notification email to owner
    if (propertyResult.tenant.ownerEmail) {
      const ownerEmail = getBookingNotificationEmail({
        ownerName: propertyResult.tenant.ownerName || "Proprietario",
        propertyName: propertyResult.name,
        guestName: data.guestName,
        guestEmail: data.guestEmail,
        guestPhone: data.guestPhone,
        checkIn: data.checkIn,
        checkOut: data.checkOut,
        guests: data.guests,
        totalPrice: pricing.total,
        bookingId: newBooking.id,
        notes: data.notes || undefined,
      })
      sendEmail({
        to: propertyResult.tenant.ownerEmail,
        subject: ownerEmail.subject,
        html: ownerEmail.html,
      }).catch((err) => console.error("Error sending owner email:", err))
    }

    return {
      success: true,
      booking: {
        id: newBooking.id,
        checkIn: newBooking.checkIn,
        checkOut: newBooking.checkOut,
        total: newBooking.total,
        status: newBooking.status,
      },
    }
  } catch (error) {
    console.error("Erro ao criar reserva:", error)
    return { success: false, error: "Erro ao criar reserva" }
  }
}

export async function getBookingById(bookingId: string, tenantId: string) {
  const result = await db.query.booking.findFirst({
    where: and(eq(booking.id, bookingId), eq(booking.tenantId, tenantId)),
    with: {
      property: {
        with: {
          propertyImages: true,
        },
      },
      tenant: {
        columns: {
          name: true,
          ownerEmail: true,
          ownerPhone: true,
          pixKey: true,
          pixKeyType: true,
        },
      },
    },
  })

  if (!result) return null

  // Filter to get cover image only
  const coverImages = result.property.propertyImages.filter((img) => img.isCover)

  return {
    ...result,
    property: {
      ...result.property,
      images: coverImages.length > 0 ? coverImages : result.property.propertyImages.slice(0, 1),
    },
  }
}

export async function confirmBooking(
  bookingId: string,
  tenantId: string
): Promise<{ success: boolean; error?: string }> {
  const bookingResult = await db.query.booking.findFirst({
    where: and(eq(booking.id, bookingId), eq(booking.tenantId, tenantId)),
    with: {
      property: true,
      tenant: true,
    },
  })

  if (!bookingResult) {
    return { success: false, error: "Reserva não encontrada" }
  }

  if (bookingResult.status !== "pending") {
    return { success: false, error: "Reserva não pode ser confirmada" }
  }

  await db
    .update(booking)
    .set({
      status: "confirmed",
      paymentStatus: "paid",
      paidAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    .where(eq(booking.id, bookingId))

  // Send status email to guest
  const statusEmail = getBookingStatusEmail({
    guestName: bookingResult.guestName,
    propertyName: bookingResult.property.name,
    checkIn: new Date(bookingResult.checkIn),
    checkOut: new Date(bookingResult.checkOut),
    totalPrice: bookingResult.total,
    bookingId: bookingResult.id,
    status: "confirmed",
    ownerPhone: bookingResult.tenant.ownerPhone || undefined,
  })
  sendEmail({
    to: bookingResult.guestEmail,
    subject: statusEmail.subject,
    html: statusEmail.html,
  }).catch((err) => console.error("Error sending status email:", err))

  return { success: true }
}

export async function cancelBooking(
  bookingId: string,
  tenantId: string,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  const bookingResult = await db.query.booking.findFirst({
    where: and(eq(booking.id, bookingId), eq(booking.tenantId, tenantId)),
    with: {
      property: true,
      tenant: true,
    },
  })

  if (!bookingResult) {
    return { success: false, error: "Reserva não encontrada" }
  }

  if (!["pending", "confirmed"].includes(bookingResult.status)) {
    return { success: false, error: "Reserva não pode ser cancelada" }
  }

  await db
    .update(booking)
    .set({
      status: "cancelled",
      cancelledAt: new Date().toISOString(),
      cancellationReason: reason || null,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(booking.id, bookingId))

  // Send cancellation email to guest
  const statusEmail = getBookingStatusEmail({
    guestName: bookingResult.guestName,
    propertyName: bookingResult.property.name,
    checkIn: new Date(bookingResult.checkIn),
    checkOut: new Date(bookingResult.checkOut),
    totalPrice: bookingResult.total,
    bookingId: bookingResult.id,
    status: "cancelled",
  })
  sendEmail({
    to: bookingResult.guestEmail,
    subject: statusEmail.subject,
    html: statusEmail.html,
  }).catch((err) => console.error("Error sending cancellation email:", err))

  return { success: true }
}
