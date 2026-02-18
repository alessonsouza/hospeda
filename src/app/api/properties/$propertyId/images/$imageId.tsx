import { createFileRoute } from "@tanstack/react-router"
import { db, property, propertyImage } from "@/db"
import { eq, and } from "drizzle-orm"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { deleteFile } from "@/lib/upload"

export const Route = createFileRoute("/api/properties/$propertyId/images/$imageId")({
  server: {
    handlers: {
      // Update image (set cover, update alt, etc.)
      PATCH: async ({ request, params }) => {
        try {
          const currentTenant = await resolveTenantOrFallback(request)
          const { propertyId, imageId } = params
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

          const { isCover, alt } = body

          // If setting as cover, unset other covers first
          if (isCover) {
            await db
              .update(propertyImage)
              .set({ isCover: false })
              .where(eq(propertyImage.propertyId, propertyId))
          }

          const [image] = await db
            .update(propertyImage)
            .set({
              ...(isCover !== undefined && { isCover }),
              ...(alt !== undefined && { alt }),
            })
            .where(eq(propertyImage.id, imageId))
            .returning()

          return new Response(
            JSON.stringify(image),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        } catch (error) {
          console.error("Update image error:", error)
          return new Response(
            JSON.stringify({ error: "Failed to update image" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },

      // Delete image
      DELETE: async ({ request, params }) => {
        try {
          const currentTenant = await resolveTenantOrFallback(request)
          const { propertyId, imageId } = params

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

          // Get image to delete file
          const image = await db.query.propertyImage.findFirst({
            where: eq(propertyImage.id, imageId),
          })

          if (!image) {
            return new Response(
              JSON.stringify({ error: "Image not found" }),
              { status: 404, headers: { "Content-Type": "application/json" } }
            )
          }

          // Delete from database
          await db
            .delete(propertyImage)
            .where(eq(propertyImage.id, imageId))

          // Delete file from disk (if it's a local upload)
          if (image.url.startsWith("/uploads/")) {
            await deleteFile(image.url)
          }

          return new Response(
            JSON.stringify({ success: true }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        } catch (error) {
          console.error("Delete image error:", error)
          return new Response(
            JSON.stringify({ error: "Failed to delete image" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },
    },
  },
})
