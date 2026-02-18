import { createFileRoute } from "@tanstack/react-router"
import { db, property } from "@/db"
import { eq, and } from "drizzle-orm"
import { createId } from "@paralleldrive/cuid2"
import { resolveTenantOrFallback } from "@/lib/tenant"

export const Route = createFileRoute("/api/properties/")({
  server: {
    handlers: {
      // Create a new property
      POST: async ({ request }) => {
        try {
          const tenant = await resolveTenantOrFallback(request)
          const body = await request.json()

          const {
            name,
            slug,
            description,
            shortDescription,
            city,
            state,
            maxGuests,
            bedrooms,
            beds,
            bathrooms,
            basePrice,
          } = body

          // Validate required fields
          if (!name || !slug || !description || !city || !state) {
            return new Response(
              JSON.stringify({ error: "Campos obrigatórios faltando" }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            )
          }

          // Check if slug already exists for this tenant
          const existingProperty = await db.query.property.findFirst({
            where: and(
              eq(property.tenantId, tenant.id),
              eq(property.slug, slug)
            ),
          })

          if (existingProperty) {
            return new Response(
              JSON.stringify({ error: "Uma propriedade com este slug já existe" }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            )
          }

          const now = new Date().toISOString()

          const [newProperty] = await db
            .insert(property)
            .values({
              id: createId(),
              tenantId: tenant.id,
              name,
              slug,
              description,
              shortDescription: shortDescription || null,
              city,
              state,
              maxGuests: maxGuests || 4,
              bedrooms: bedrooms || 2,
              beds: beds || 2,
              bathrooms: bathrooms || 1,
              basePrice: basePrice || 20000,
              address: "",
              cleaningFee: 0,
              extraGuestFee: 0,
              minGuestsForFee: maxGuests || 4,
              minNights: 1,
              maxNights: 30,
              checkInTime: "14:00",
              checkOutTime: "11:00",
              advanceNotice: 0,
              isPublished: false,
              isActive: true,
              createdAt: now,
              updatedAt: now,
            })
            .returning()

          return new Response(JSON.stringify(newProperty), {
            status: 201,
            headers: { "Content-Type": "application/json" },
          })
        } catch (error) {
          console.error("Error creating property:", error)
          return new Response(
            JSON.stringify({ error: "Falha ao criar propriedade" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },
    },
  },
})
