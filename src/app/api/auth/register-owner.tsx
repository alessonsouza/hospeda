import { createFileRoute } from "@tanstack/react-router"
import { db } from "@/db"
import { tenant, user, account } from "@/db/schema"
import { eq } from "drizzle-orm"
import { slugify, generateId } from "@/lib/utils"
import { auth } from "@/lib/auth"

export const Route = createFileRoute("/api/auth/register-owner")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json()
          const { name, email, password, businessName, phone } = body

          // Validate required fields
          if (!name || !email || !password || !businessName) {
            return new Response(
              JSON.stringify({ error: "Todos os campos obrigatorios devem ser preenchidos" }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            )
          }

          // Validate password length
          if (password.length < 6) {
            return new Response(
              JSON.stringify({ error: "Senha deve ter pelo menos 6 caracteres" }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            )
          }

          // Generate slug from business name
          let slug = slugify(businessName)

          // Check if slug already exists and make it unique
          const existingTenant = await db.query.tenant.findFirst({
            where: eq(tenant.slug, slug),
          })

          if (existingTenant) {
            // Add random suffix to make unique
            slug = `${slug}-${Math.random().toString(36).substring(2, 6)}`
          }

          // Check if email already exists
          const existingUser = await db.query.user.findFirst({
            where: eq(user.email, email),
          })

          if (existingUser) {
            return new Response(
              JSON.stringify({ error: "Este email ja esta em uso" }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            )
          }

          const now = new Date().toISOString()
          const tenantId = generateId()

          // Create tenant first
          await db.insert(tenant).values({
            id: tenantId,
            name: businessName,
            slug,
            ownerName: name,
            ownerEmail: email,
            ownerPhone: phone || null,
            plan: "basic",
            status: "active",
            primaryColor: "#10b981",
            createdAt: now,
            updatedAt: now,
          })

          // Create user using better-auth API
          const signupResult = await auth.api.signUpEmail({
            body: {
              name,
              email,
              password,
            },
          })

          if (!signupResult || !signupResult.user) {
            // Rollback tenant creation
            await db.delete(tenant).where(eq(tenant.id, tenantId))
            return new Response(
              JSON.stringify({ error: "Erro ao criar usuario" }),
              { status: 500, headers: { "Content-Type": "application/json" } }
            )
          }

          // Update user with tenantId and role
          await db
            .update(user)
            .set({
              tenantId,
              role: "owner",
              phone: phone || null,
              updatedAt: now,
            })
            .where(eq(user.id, signupResult.user.id))

          return new Response(
            JSON.stringify({
              success: true,
              user: {
                id: signupResult.user.id,
                name,
                email,
                role: "owner",
                tenantId,
              },
              tenant: {
                id: tenantId,
                name: businessName,
                slug,
              },
            }),
            { status: 201, headers: { "Content-Type": "application/json" } }
          )
        } catch (error) {
          console.error("Error in register-owner:", error)
          return new Response(
            JSON.stringify({ error: "Erro interno do servidor" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },
    },
  },
})
