import { createFileRoute } from "@tanstack/react-router"
import { prisma } from "@/lib/prisma"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { deleteFile } from "@/lib/upload"

export const Route = createFileRoute("/api/properties/$propertyId/images/$imageId")({
  server: {
    handlers: {
      // Update image (set cover, update alt, etc.)
      PATCH: async ({ request, params }) => {
        try {
          const tenant = await resolveTenantOrFallback(request)
          const { propertyId, imageId } = params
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

          const { isCover, alt } = body

          // If setting as cover, unset other covers first
          if (isCover) {
            await prisma.propertyImage.updateMany({
              where: { propertyId },
              data: { isCover: false },
            })
          }

          const image = await prisma.propertyImage.update({
            where: { id: imageId },
            data: {
              ...(isCover !== undefined && { isCover }),
              ...(alt !== undefined && { alt }),
            },
          })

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
          const tenant = await resolveTenantOrFallback(request)
          const { propertyId, imageId } = params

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

          // Get image to delete file
          const image = await prisma.propertyImage.findUnique({
            where: { id: imageId },
          })

          if (!image) {
            return new Response(
              JSON.stringify({ error: "Image not found" }),
              { status: 404, headers: { "Content-Type": "application/json" } }
            )
          }

          // Delete from database
          await prisma.propertyImage.delete({
            where: { id: imageId },
          })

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
