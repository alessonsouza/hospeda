import { createFileRoute } from "@tanstack/react-router"
import { db, tenant } from "@/db"
import { eq } from "drizzle-orm"
import { resolveTenantOrFallback } from "@/lib/tenant"

export const Route = createFileRoute("/api/settings")({
  server: {
    handlers: {
      PATCH: async ({ request }) => {
        try {
          const currentTenant = await resolveTenantOrFallback(request)
          const body = await request.json()

          const { name, logo, primaryColor } = body

          const [updatedTenant] = await db
            .update(tenant)
            .set({
              ...(name !== undefined && { name }),
              ...(logo !== undefined && { logo }),
              ...(primaryColor !== undefined && { primaryColor }),
              updatedAt: new Date().toISOString(),
            })
            .where(eq(tenant.id, currentTenant.id))
            .returning()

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
