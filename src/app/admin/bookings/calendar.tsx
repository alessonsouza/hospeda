import { createFileRoute } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { prisma } from "@/lib/prisma"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { BookingCalendar } from "@/components/admin/BookingCalendar"

const getCalendarData = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    const tenant = await resolveTenantOrFallback(request)

    const properties = await prisma.property.findMany({
      where: { tenantId: tenant.id },
      select: {
        id: true,
        name: true,
      },
    })

    const bookings = await prisma.booking.findMany({
      where: {
        property: {
          tenantId: tenant.id,
        },
        status: {
          in: ["pending", "confirmed"],
        },
      },
      include: {
        property: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    const blockedDates = await prisma.blockedDate.findMany({
      where: {
        property: {
          tenantId: tenant.id,
        },
      },
      include: {
        property: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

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
