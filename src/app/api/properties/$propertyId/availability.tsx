import { createFileRoute } from "@tanstack/react-router"
import { getAvailabilityForRange } from "@/lib/services/availability.service"
import { addMonths, startOfDay } from "date-fns"

export const Route = createFileRoute("/api/properties/$propertyId/availability")({
  server: {
    handlers: {
      // Get unavailable dates for a property
      GET: async ({ params, request }) => {
        try {
          const { propertyId } = params
          const url = new URL(request.url)

          // Por padrão, buscar disponibilidade para os próximos 6 meses
          const monthsAhead = parseInt(url.searchParams.get("months") || "6")

          const startDate = startOfDay(new Date())
          const endDate = addMonths(startDate, monthsAhead)

          const availability = await getAvailabilityForRange(
            propertyId,
            startDate,
            endDate
          )

          // Retornar apenas as datas indisponíveis para economizar bandwidth
          const unavailableDates = availability
            .filter((d) => !d.available)
            .map((d) => ({
              date: d.date.toISOString(),
              reason: d.reason,
            }))

          return new Response(
            JSON.stringify({
              unavailableDates,
              generatedAt: new Date().toISOString(),
            }),
            {
              status: 200,
              headers: {
                "Content-Type": "application/json",
                // Cache por 1 minuto para evitar muitas requisições
                "Cache-Control": "public, max-age=60",
              },
            }
          )
        } catch (error) {
          console.error("Error fetching availability:", error)
          return new Response(
            JSON.stringify({ error: "Failed to fetch availability" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },
    },
  },
})
