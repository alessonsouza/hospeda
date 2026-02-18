import { createServerFn } from "@tanstack/react-start"
import { db, booking, property } from "@/db"
import { eq, and, gte, lte, desc, sql } from "drizzle-orm"
import { createBooking } from "@/lib/services/booking.service"
import { bookingFormSchema } from "@/lib/validations/booking"
import { z } from "zod"

export const getBookings = createServerFn({ method: "GET" })
  .inputValidator((data: { tenantId: string; status?: string; startDate?: string; endDate?: string }) => data)
  .handler(async ({ data }) => {
    // Build conditions array
    const conditions = [eq(property.tenantId, data.tenantId)]

    if (data.status && data.status !== "all") {
      conditions.push(eq(booking.status, data.status))
    }

    if (data.startDate) {
      conditions.push(gte(booking.checkIn, data.startDate))
    }

    if (data.endDate) {
      conditions.push(lte(booking.checkOut, data.endDate))
    }

    const bookings = await db.query.booking.findMany({
      where: and(...conditions),
      with: {
        property: {
          columns: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
      orderBy: desc(booking.createdAt),
    })

    return bookings
  })

export const getBookingById = createServerFn({ method: "GET" })
  .inputValidator((data: { bookingId: string }) => data)
  .handler(async ({ data }) => {
    const result = await db.query.booking.findFirst({
      where: eq(booking.id, data.bookingId),
      with: {
        property: {
          with: {
            tenant: true,
          },
        },
      },
    })

    return result ?? null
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
        error: "Dados invalidos",
        errors: parsed.error.flatten().fieldErrors,
      }
    }

    const result = await createBooking(data.tenantId, parsed.data)
    return result
  })

export const updateBookingStatus = createServerFn({ method: "POST" })
  .inputValidator((data: { bookingId: string; status: string }) => data)
  .handler(async ({ data }) => {
    const [updatedBooking] = await db
      .update(booking)
      .set({
        status: data.status,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(booking.id, data.bookingId))
      .returning()

    return updatedBooking
  })

export const getBookingStats = createServerFn({ method: "GET" })
  .inputValidator((data: { tenantId: string }) => data)
  .handler(async ({ data }) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayStr = today.toISOString()

    // Get counts using separate queries
    const [pendingResult, confirmedResult, upcomingResult, revenueResult] = await Promise.all([
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(booking)
        .innerJoin(property, eq(booking.propertyId, property.id))
        .where(and(
          eq(property.tenantId, data.tenantId),
          eq(booking.status, "pending")
        )),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(booking)
        .innerJoin(property, eq(booking.propertyId, property.id))
        .where(and(
          eq(property.tenantId, data.tenantId),
          eq(booking.status, "confirmed")
        )),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(booking)
        .innerJoin(property, eq(booking.propertyId, property.id))
        .where(and(
          eq(property.tenantId, data.tenantId),
          eq(booking.status, "confirmed"),
          gte(booking.checkIn, todayStr)
        )),
      db
        .select({ sum: sql<number>`coalesce(sum(${booking.total}), 0)::int` })
        .from(booking)
        .innerJoin(property, eq(booking.propertyId, property.id))
        .where(and(
          eq(property.tenantId, data.tenantId),
          eq(booking.status, "confirmed")
        )),
    ])

    return {
      pending: pendingResult[0]?.count ?? 0,
      confirmed: confirmedResult[0]?.count ?? 0,
      upcoming: upcomingResult[0]?.count ?? 0,
      revenue: revenueResult[0]?.sum ?? 0,
    }
  })
