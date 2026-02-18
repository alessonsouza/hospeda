import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { db, user } from "@/db"
import { eq } from "drizzle-orm"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { auth } from "@/lib/auth"
import { UserForm } from "@/components/admin/UserForm"

const getNewUserData = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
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

    return {
      tenantId: tenant.id,
    }
  }
)

export const Route = createFileRoute("/admin/users/new")({
  loader: async () => getNewUserData(),
  component: NewUserPage,
})

function NewUserPage() {
  const navigate = useNavigate()

  const handleSuccess = () => {
    navigate({ to: "/admin/users" })
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Novo Colaborador</h1>
        <p className="text-gray-500 mt-1">
          Adicione um novo membro a sua equipe
        </p>
      </div>

      <UserForm onSuccess={handleSuccess} />
    </div>
  )
}
