import { createFileRoute } from "@tanstack/react-router"
import { prisma } from "@/lib/prisma"
import { resolveTenantOrFallback } from "@/lib/tenant"

export const Route = createFileRoute("/api/settings")({
  server: {
    handlers: {
      PATCH: async ({ request }) => {
        try {
          const tenant = await resolveTenantOrFallback(request)
          const body = await request.json()

          const { name, logo, primaryColor } = body

          const updatedTenant = await prisma.tenant.update({
            where: { id: tenant.id },
            data: {
              ...(name !== undefined && { name }),
              ...(logo !== undefined && { logo }),
              ...(primaryColor !== undefined && { primaryColor }),
            },
          })

          return new Response(
            JSON.stringify(updatedTenant),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        } catch (error) {
          console.error("Settings update error:", error)
          return new Response(
            JSON.stringify({ error: "Failed to update settings" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },
    },
  },
})
