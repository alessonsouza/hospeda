import { createFileRoute } from "@tanstack/react-router"
import { db, user } from "@/db"
import { eq, and } from "drizzle-orm"
import { auth } from "@/lib/auth"

export const Route = createFileRoute("/api/users/$userId")({
  server: {
    handlers: {
      // Get user by ID
      GET: async ({ request, params }) => {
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

          const targetUser = await db.query.user.findFirst({
            where: and(
              eq(user.id, params.userId),
              eq(user.tenantId, currentUser.tenantId)
            ),
          })

          if (!targetUser) {
            return new Response(
              JSON.stringify({ error: "Usuario nao encontrado" }),
              { status: 404, headers: { "Content-Type": "application/json" } }
            )
          }

          return new Response(
            JSON.stringify({ user: targetUser }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        } catch (error) {
          console.error("Error fetching user:", error)
          return new Response(
            JSON.stringify({ error: "Erro ao buscar usuario" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },

      // Update user
      PUT: async ({ request, params }) => {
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

          const targetUser = await db.query.user.findFirst({
            where: and(
              eq(user.id, params.userId),
              eq(user.tenantId, currentUser.tenantId)
            ),
          })

          if (!targetUser) {
            return new Response(
              JSON.stringify({ error: "Usuario nao encontrado" }),
              { status: 404, headers: { "Content-Type": "application/json" } }
            )
          }

          if (targetUser.role === "owner") {
            return new Response(
              JSON.stringify({ error: "Nao e possivel editar o proprietario por esta interface" }),
              { status: 403, headers: { "Content-Type": "application/json" } }
            )
          }

          const body = await request.json()
          const { name, phone } = body

          const now = new Date().toISOString()

          const [updatedUser] = await db
            .update(user)
            .set({
              ...(name && { name }),
              phone: phone || null,
              updatedAt: now,
            })
            .where(eq(user.id, params.userId))
            .returning()

          return new Response(
            JSON.stringify({ user: updatedUser }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        } catch (error) {
          console.error("Error updating user:", error)
          return new Response(
            JSON.stringify({ error: "Erro ao atualizar usuario" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },

      // Delete user
      DELETE: async ({ request, params }) => {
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

          const targetUser = await db.query.user.findFirst({
            where: and(
              eq(user.id, params.userId),
              eq(user.tenantId, currentUser.tenantId)
            ),
          })

          if (!targetUser) {
            return new Response(
              JSON.stringify({ error: "Usuario nao encontrado" }),
              { status: 404, headers: { "Content-Type": "application/json" } }
            )
          }

          if (targetUser.role === "owner") {
            return new Response(
              JSON.stringify({ error: "Nao e possivel remover o proprietario" }),
              { status: 403, headers: { "Content-Type": "application/json" } }
            )
          }

          await db.delete(user).where(eq(user.id, params.userId))

          return new Response(
            JSON.stringify({ success: true }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        } catch (error) {
          console.error("Error deleting user:", error)
          return new Response(
            JSON.stringify({ error: "Erro ao remover usuario" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },
    },
  },
})
