import { createFileRoute } from "@tanstack/react-router"
import { db, property } from "@/db"
import { eq } from "drizzle-orm"

export const Route = createFileRoute("/api/properties/$propertyId/publish")({
  server: {
    handlers: {
      // Toggle property publish status
      PATCH: async ({ params, request }) => {
        try {
          const { propertyId } = params
          const body = await request.json()
          const { isPublished } = body

          const [updatedProperty] = await db
            .update(property)
            .set({
              isPublished,
              updatedAt: new Date().toISOString(),
            })
            .where(eq(property.id, propertyId))
            .returning()

          if (!updatedProperty) {
            return new Response(
              JSON.stringify({ error: "Propriedade não encontrada" }),
              { status: 404, headers: { "Content-Type": "application/json" } }
            )
          }

          return new Response(JSON.stringify(updatedProperty), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          })
        } catch (error) {
          console.error("Error updating property publish status:", error)
          return new Response(
            JSON.stringify({ error: "Falha ao atualizar status de publicação" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },
    },
  },
})
