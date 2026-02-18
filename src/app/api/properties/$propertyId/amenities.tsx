import { createFileRoute } from "@tanstack/react-router"
import { db, property, propertyAmenity } from "@/db"
import { eq, and } from "drizzle-orm"
import { resolveTenantOrFallback } from "@/lib/tenant"

export const Route = createFileRoute("/api/properties/$propertyId/amenities")({
  server: {
    handlers: {
      // Update property amenities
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

          const { amenityIds } = body as { amenityIds: string[] }

          // Delete existing amenities for this property
          await db
            .delete(propertyAmenity)
            .where(eq(propertyAmenity.propertyId, propertyId))

          // Insert new amenities
          if (amenityIds.length > 0) {
            await db.insert(propertyAmenity).values(
              amenityIds.map((amenityId) => ({
                propertyId,
                amenityId,
              }))
            )
          }

          return new Response(
            JSON.stringify({ success: true }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        } catch (error) {
          console.error("Update amenities error:", error)
          return new Response(
            JSON.stringify({ error: "Failed to update amenities" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },
    },
  },
})
