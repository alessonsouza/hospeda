import { createFileRoute } from "@tanstack/react-router"
import { db, booking, bookingExtraService, tenant } from "@/db"
import { eq } from "drizzle-orm"
import { calculatePrice } from "@/lib/services/pricing.service"
import { checkDateRangeAvailable } from "@/lib/services/availability.service"

interface ExtraServiceInput {
  extraServiceId: string
  quantity: number
  notes: string
  priceAtBooking: number
}

interface BookingInput {
  propertyId: string
  checkIn: string
  checkOut: string
  guests: number
  guestName: string
  guestEmail: string
  guestPhone: string
  guestDocument?: string
  notes?: string
  extraServices?: ExtraServiceInput[]
}

export const Route = createFileRoute("/api/bookings")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          // Get tenant from header
          const tenantSlug = request.headers.get("X-Tenant-Slug")
          if (!tenantSlug) {
            return new Response(
              JSON.stringify({ error: "Tenant not specified" }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            )
          }

          const tenantResult = await db.query.tenant.findFirst({
            where: eq(tenant.slug, tenantSlug),
          })

          if (!tenantResult) {
            return new Response(
              JSON.stringify({ error: "Tenant not found" }),
              { status: 404, headers: { "Content-Type": "application/json" } }
            )
          }

          const body: BookingInput = await request.json()
          const {
            propertyId,
            checkIn: checkInStr,
            checkOut: checkOutStr,
            guests,
            guestName,
            guestEmail,
            guestPhone,
            guestDocument,
            notes,
            extraServices = [],
          } = body

          const checkIn = new Date(checkInStr)
          const checkOut = new Date(checkOutStr)

          // Check availability
          const { available: isAvailable } = await checkDateRangeAvailable(propertyId, checkIn, checkOut)
          if (!isAvailable) {
            return new Response(
              JSON.stringify({ error: "Datas nao disponiveis" }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            )
          }

          // Calculate pricing
          const pricing = await calculatePrice(propertyId, checkIn, checkOut, guests)
          if (!pricing) {
            return new Response(
              JSON.stringify({ error: "Erro ao calcular preco" }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            )
          }

          // Calculate extra services total
          const extraServicesTotal = extraServices.reduce((acc, s) => {
            return acc + s.priceAtBooking * s.quantity
          }, 0)

          const grandTotal = pricing.total + extraServicesTotal

          // Create booking
          const bookingId = crypto.randomUUID()
          const now = new Date().toISOString()

          await db.insert(booking).values({
            id: bookingId,
            tenantId: tenantResult.id,
            propertyId,
            guestName,
            guestEmail,
            guestPhone,
            guestDocument: guestDocument || null,
            checkIn: checkIn.toISOString(),
            checkOut: checkOut.toISOString(),
            nights: pricing.nights,
            guests,
            nightlyRate: pricing.averageNightlyRate,
            subtotal: pricing.subtotal,
            cleaningFee: pricing.cleaningFee,
            extraGuestFee: pricing.extraGuestFee,
            discount: 0,
            total: grandTotal,
            status: "pending",
            paymentStatus: "pending",
            notes: notes || null,
            createdAt: now,
            updatedAt: now,
          })

          // Create extra service associations
          if (extraServices.length > 0) {
            await db.insert(bookingExtraService).values(
              extraServices.map((s) => ({
                id: crypto.randomUUID(),
                bookingId,
                extraServiceId: s.extraServiceId,
                quantity: s.quantity,
                priceAtBooking: s.priceAtBooking * s.quantity,
                notes: s.notes || null,
                createdAt: now,
              }))
            )
          }

          return new Response(
            JSON.stringify({
              booking: {
                id: bookingId,
                total: grandTotal,
              },
            }),
            { status: 201, headers: { "Content-Type": "application/json" } }
          )
        } catch (error) {
          console.error("Error creating booking:", error)
          return new Response(
            JSON.stringify({ error: "Erro ao criar reserva" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },
    },
  },
})
