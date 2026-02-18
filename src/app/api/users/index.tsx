import { createFileRoute } from "@tanstack/react-router"
import { db, user } from "@/db"
import { eq, and } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { generateId } from "@/lib/utils"

export const Route = createFileRoute("/api/users/")({
  server: {
    handlers: {
      // List users for tenant
      GET: async ({ request }) => {
        try {
          const session = await auth.api.getSession({ headers: request.headers })
          if (!session?.user) {
            return new Response(
              JSON.stringify({ error: "Nao autorizado" }),
              { status: 401, headers: { "Content-Type": "application/json" } }
            )
          }

          const currentUser = await db.query.user.findFirst({
            where: eq(user.id, session.user.id),
          })

          if (!currentUser?.tenantId || currentUser.role !== "owner") {
            return new Response(
              JSON.stringify({ error: "Acesso negado" }),
              { status: 403, headers: { "Content-Type": "application/json" } }
            )
          }

          const users = await db.query.user.findMany({
            where: eq(user.tenantId, currentUser.tenantId),
            orderBy: (user, { desc }) => [desc(user.createdAt)],
          })

          return new Response(
            JSON.stringify({ users }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        } catch (error) {
          console.error("Error fetching users:", error)
          return new Response(
            JSON.stringify({ error: "Erro ao buscar usuarios" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },

      // Create staff user
      POST: async ({ request }) => {
        try {
          const session = await auth.api.getSession({ headers: request.headers })
          if (!session?.user) {
            return new Response(
              JSON.stringify({ error: "Nao autorizado" }),
              { status: 401, headers: { "Content-Type": "application/json" } }
            )
          }

          const currentUser = await db.query.user.findFirst({
            where: eq(user.id, session.user.id),
          })

          if (!currentUser?.tenantId || currentUser.role !== "owner") {
            return new Response(
              JSON.stringify({ error: "Acesso negado" }),
              { status: 403, headers: { "Content-Type": "application/json" } }
            )
          }

          const body = await request.json()
          const { name, email, password, phone } = body

          if (!name || !email || !password) {
            return new Response(
              JSON.stringify({ error: "Nome, email e senha sao obrigatorios" }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            )
          }

          if (password.length < 6) {
            return new Response(
              JSON.stringify({ error: "Senha deve ter pelo menos 6 caracteres" }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            )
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

          // Create user using better-auth API
          const signupResult = await auth.api.signUpEmail({
            body: { name, email, password },
          })

          if (!signupResult || !signupResult.user) {
            return new Response(
              JSON.stringify({ error: "Erro ao criar usuario" }),
              { status: 500, headers: { "Content-Type": "application/json" } }
            )
          }

          const now = new Date().toISOString()

          // Update user with tenantId and role
          const [newUser] = await db
            .update(user)
            .set({
              tenantId: currentUser.tenantId,
              role: "staff",
              phone: phone || null,
              updatedAt: now,
            })
            .where(eq(user.id, signupResult.user.id))
            .returning()

          return new Response(
            JSON.stringify({ user: newUser }),
            { status: 201, headers: { "Content-Type": "application/json" } }
          )
        } catch (error) {
          console.error("Error creating user:", error)
          return new Response(
            JSON.stringify({ error: "Erro ao criar usuario" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },
    },
  },
})
