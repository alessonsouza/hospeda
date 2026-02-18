import { createFileRoute } from "@tanstack/react-router"
import { db, property, propertyExtraService } from "@/db"
import { eq, and } from "drizzle-orm"
import { resolveTenantOrFallback } from "@/lib/tenant"

export const Route = createFileRoute("/api/properties/$propertyId/services")({
  server: {
    handlers: {
      // Update property extra services
      PUT: async ({ request, params }) => {
        try {
          const currentTenant = await resolveTenantOrFallback(request)
          const { propertyId } = params
          const body = await request.json()

          // Verify property belongs to tenant
          const propertyResult = await db.query.property.findFirst({
            where: and(
              eq(property.id, propertyId),
              eq(property.tenantId, currentTenant.id)
            ),
          })

          if (!propertyResult) {
            return new Response(
              JSON.stringify({ error: "Property not found" }),
              { status: 404, headers: { "Content-Type": "application/json" } }
            )
          }

          const { serviceIds } = body as { serviceIds: string[] }

          // Delete existing services for this property
          await db
            .delete(propertyExtraService)
            .where(eq(propertyExtraService.propertyId, propertyId))

          // Insert new services
          if (serviceIds.length > 0) {
            await db.insert(propertyExtraService).values(
              serviceIds.map((extraServiceId) => ({
                propertyId,
                extraServiceId,
              }))
            )
          }

          return new Response(
            JSON.stringify({ success: true }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        } catch (error) {
          console.error("Update services error:", error)
          return new Response(
            JSON.stringify({ error: "Failed to update services" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },
    },
  },
})
