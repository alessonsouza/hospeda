import { createFileRoute } from "@tanstack/react-router"
import { prisma } from "@/lib/prisma"
import { resolveTenantOrFallback } from "@/lib/tenant"

export const Route = createFileRoute("/api/properties/$propertyId/images")({
  server: {
    handlers: {
      // Create new image
      POST: async ({ request, params }) => {
        try {
          const tenant = await resolveTenantOrFallback(request)
          const { propertyId } = params
          const body = await request.json()

          // Verify property belongs to tenant
          const property = await prisma.property.findFirst({
            where: { id: propertyId, tenantId: tenant.id },
          })

          if (!property) {
            return new Response(
              JSON.stringify({ error: "Property not found" }),
              { status: 404, headers: { "Content-Type": "application/json" } }
            )
          }

          const { url, alt, isCover } = body

          // Get current max order
          const maxOrderImage = await prisma.propertyImage.findFirst({
            where: { propertyId },
            orderBy: { order: "desc" },
          })

          const newOrder = (maxOrderImage?.order ?? -1) + 1

          // If this is marked as cover, unset other covers
          if (isCover) {
            await prisma.propertyImage.updateMany({
              where: { propertyId },
              data: { isCover: false },
            })
          }

          const image = await prisma.propertyImage.create({
            data: {
              propertyId,
              url,
              alt,
              order: newOrder,
              isCover: isCover ?? false,
            },
          })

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
          const tenant = await resolveTenantOrFallback(request)
          const { propertyId } = params
          const body = await request.json()

          // Verify property belongs to tenant
          const property = await prisma.property.findFirst({
            where: { id: propertyId, tenantId: tenant.id },
          })

          if (!property) {
            return new Response(
              JSON.stringify({ error: "Property not found" }),
              { status: 404, headers: { "Content-Type": "application/json" } }
            )
          }

          const { imageIds } = body as { imageIds: string[] }

          // Update order for each image
          await Promise.all(
            imageIds.map((id, index) =>
              prisma.propertyImage.update({
                where: { id },
                data: { order: index },
              })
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
