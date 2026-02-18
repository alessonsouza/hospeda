import { createFileRoute } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { db, property, booking, blockedDate } from "@/db"
import { eq, inArray } from "drizzle-orm"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { BookingCalendar } from "@/components/admin/BookingCalendar"

const getCalendarData = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    const tenant = await resolveTenantOrFallback(request)

    const properties = await db.query.property.findMany({
      where: eq(property.tenantId, tenant.id),
      columns: {
        id: true,
        name: true,
      },
    })

    const propertyIds = properties.map(p => p.id)

    const bookings = propertyIds.length > 0
      ? await db.query.booking.findMany({
          where: inArray(booking.status, ["pending", "confirmed"]),
          with: {
            property: {
              columns: {
                id: true,
                name: true,
              },
            },
          },
        }).then(results => results.filter(b => propertyIds.includes(b.propertyId)))
      : []

    const blockedDates = propertyIds.length > 0
      ? await db.query.blockedDate.findMany({
          with: {
            property: {
              columns: {
                id: true,
                name: true,
              },
            },
          },
        }).then(results => results.filter(bd => propertyIds.includes(bd.propertyId)))
      : []

    return {
      properties,
      bookings,
      blockedDates,
      tenantSlug: tenant.slug,
    }
  }
)

type CalendarSearch = {
  month?: number
  year?: number
  propertyId?: string
}

export const Route = createFileRoute("/admin/bookings/calendar")({
  validateSearch: (search: Record<string, unknown>): CalendarSearch => ({
    month: typeof search.month === "number" ? search.month : undefined,
    year: typeof search.year === "number" ? search.year : undefined,
    propertyId: typeof search.propertyId === "string" ? search.propertyId : undefined,
  }),
  loader: async () => getCalendarData(),
  component: CalendarPage,
})

function CalendarPage() {
  const { properties, bookings, blockedDates } = Route.useLoaderData()
  const search = Route.useSearch()

  const now = new Date()
  const selectedMonth = search.month ?? now.getMonth()
  const selectedYear = search.year ?? now.getFullYear()
  const selectedPropertyId = search.propertyId ?? null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Calendario</h1>
        <p className="text-gray-500 mt-1">
          Visualize suas reservas e bloqueios no calendario
        </p>
      </div>

      <BookingCalendar
        properties={properties}
        bookings={bookings}
        blockedDates={blockedDates}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
        selectedPropertyId={selectedPropertyId}
      />
    </div>
  )
}
