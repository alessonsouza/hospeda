import { createServerFn } from "@tanstack/react-start"
import { prisma } from "@/lib/prisma"
import { createBooking } from "@/lib/services/booking.service"
import { bookingFormSchema } from "@/lib/validations/booking"
import { z } from "zod"

export const getBookings = createServerFn({ method: "GET" })
  .inputValidator((data: { tenantId: string; status?: string; startDate?: string; endDate?: string }) => data)
  .handler(async ({ data }) => {
    const where: Record<string, unknown> = {
      property: {
        tenantId: data.tenantId,
      },
    }

    if (data.status && data.status !== "all") {
      where.status = data.status
    }

    if (data.startDate) {
      where.checkIn = {
        gte: new Date(data.startDate),
      }
    }

    if (data.endDate) {
      where.checkOut = {
        lte: new Date(data.endDate),
      }
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        property: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return bookings
  })

export const getBookingById = createServerFn({ method: "GET" })
  .inputValidator((data: { bookingId: string }) => data)
  .handler(async ({ data }) => {
    const booking = await prisma.booking.findUnique({
      where: { id: data.bookingId },
      include: {
        property: {
          include: {
            tenant: true,
          },
        },
      },
    })

    return booking
  })

const createBookingSchema = z.object({
  tenantId: z.string(),
  propertyId: z.string(),
  checkIn: z.string(),
  checkOut: z.string(),
  guests: z.number(),
  guestName: z.string(),
  guestEmail: z.string(),
  guestPhone: z.string(),
  guestDocument: z.string().optional(),
  notes: z.string().optional(),
})

export const createBookingFn = createServerFn({ method: "POST" })
  .inputValidator((data: z.infer<typeof createBookingSchema>) => createBookingSchema.parse(data))
  .handler(async ({ data }) => {
    const formData = {
      propertyId: data.propertyId,
      checkIn: new Date(data.checkIn),
      checkOut: new Date(data.checkOut),
      guests: data.guests,
      guestName: data.guestName,
      guestEmail: data.guestEmail,
      guestPhone: data.guestPhone,
      guestDocument: data.guestDocument || "",
      notes: data.notes || "",
    }

    const parsed = bookingFormSchema.safeParse(formData)

    if (!parsed.success) {
      return {
        success: false,
        error: "Dados inválidos",
        errors: parsed.error.flatten().fieldErrors,
      }
    }

    const result = await createBooking(data.tenantId, parsed.data)
    return result
  })

export const updateBookingStatus = createServerFn({ method: "POST" })
  .inputValidator((data: { bookingId: string; status: string }) => data)
  .handler(async ({ data }) => {
    const booking = await prisma.booking.update({
      where: { id: data.bookingId },
      data: { status: data.status },
    })

    return booking
  })

export const getBookingStats = createServerFn({ method: "GET" })
  .inputValidator((data: { tenantId: string }) => data)
  .handler(async ({ data }) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const [pending, confirmed, upcoming, revenue] = await Promise.all([
      prisma.booking.count({
        where: {
          property: { tenantId: data.tenantId },
          status: "pending",
        },
      }),
      prisma.booking.count({
        where: {
          property: { tenantId: data.tenantId },
          status: "confirmed",
        },
      }),
      prisma.booking.count({
        where: {
          property: { tenantId: data.tenantId },
          status: "confirmed",
          checkIn: { gte: today },
        },
      }),
      prisma.booking.aggregate({
        where: {
          property: { tenantId: data.tenantId },
          status: "confirmed",
        },
        _sum: { totalPrice: true },
      }),
    ])

    return {
      pending,
      confirmed,
      upcoming,
      revenue: revenue._sum.totalPrice || 0,
    }
  })
