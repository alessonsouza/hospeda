import { createFileRoute } from "@tanstack/react-router"
import { db, property, propertyImage } from "@/db"
import { eq, and, desc } from "drizzle-orm"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { createId } from "@paralleldrive/cuid2"

export const Route = createFileRoute("/api/properties/$propertyId/images")({
  server: {
    handlers: {
      // Create new image
      POST: async ({ request, params }) => {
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

          const { url, alt, isCover } = body

          // Get current max order
          const maxOrderImage = await db.query.propertyImage.findFirst({
            where: eq(propertyImage.propertyId, propertyId),
            orderBy: desc(propertyImage.order),
          })

          const newOrder = (maxOrderImage?.order ?? -1) + 1

          // If this is marked as cover, unset other covers
          if (isCover) {
            await db
              .update(propertyImage)
              .set({ isCover: false })
              .where(eq(propertyImage.propertyId, propertyId))
          }

          const [image] = await db
            .insert(propertyImage)
            .values({
              id: createId(),
              propertyId,
              url,
              alt,
              order: newOrder,
              isCover: isCover ?? false,
            })
            .returning()

          return new Response(
            JSON.stringify(image),
            { status: 201, headers: { "Content-Type": "application/json" } }
          )
        } catch (error) {
          console.error("Create image error:", error)
          return new Response(
            JSON.stringify({ error: "Failed to create image" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },

      // Reorder images
      PATCH: async ({ request, params }) => {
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

          const { imageIds } = body as { imageIds: string[] }

          // Update order for each image
          await Promise.all(
            imageIds.map((id, index) =>
              db
                .update(propertyImage)
                .set({ order: index })
                .where(eq(propertyImage.id, id))
            )
          )

          return new Response(
            JSON.stringify({ success: true }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        } catch (error) {
          console.error("Reorder images error:", error)
          return new Response(
            JSON.stringify({ error: "Failed to reorder images" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },
    },
  },
})
