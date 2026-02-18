import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { db, user } from "@/db"
import { eq, and } from "drizzle-orm"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { auth } from "@/lib/auth"
import { UserForm } from "@/components/admin/UserForm"

const getUserData = createServerFn({ method: "GET" })
  .inputValidator((data: { userId: string }) => data)
  .handler(async ({ data, request }) => {
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user) {
      throw new Error("Nao autorizado")
    }

    const currentUser = await db.query.user.findFirst({
      where: eq(user.id, session.user.id),
    })

    if (!currentUser?.tenantId || currentUser.role !== "owner") {
      throw new Error("Acesso negado")
    }

    const tenant = await resolveTenantOrFallback(request)

    const targetUser = await db.query.user.findFirst({
      where: and(
        eq(user.id, data.userId),
        eq(user.tenantId, tenant.id)
      ),
    })

    if (!targetUser) {
      throw new Error("Usuario nao encontrado")
    }

    if (targetUser.role === "owner") {
      throw new Error("Nao e possivel editar o proprietario por esta interface")
    }

    return {
      user: targetUser,
      tenantId: tenant.id,
    }
  })

export const Route = createFileRoute("/admin/users/$id")({
  loader: async ({ params }) => getUserData({ data: { userId: params.id } }),
  component: EditUserPage,
})

function EditUserPage() {
  const { user } = Route.useLoaderData()
  const navigate = useNavigate()

  const handleSuccess = () => {
    navigate({ to: "/admin/users" })
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Editar Usuario</h1>
        <p className="text-gray-500 mt-1">
          Atualize as informacoes do colaborador
        </p>
      </div>

      <UserForm user={user} onSuccess={handleSuccess} />
    </div>
  )
}
