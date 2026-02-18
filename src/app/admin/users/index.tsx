import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { db, user } from "@/db"
import { eq } from "drizzle-orm"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { auth } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Users, Pencil, Trash2, Mail, Phone } from "lucide-react"
import { useState } from "react"
import { useRouter } from "@tanstack/react-router"

const getUsersData = createServerFn({ method: "GET" }).handler(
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

    const users = await db.query.user.findMany({
      where: eq(user.tenantId, tenant.id),
      orderBy: (user, { desc }) => [desc(user.createdAt)],
    })

    return {
      users,
      tenantId: tenant.id,
      currentUserId: currentUser.id,
    }
  }
)

const deleteUserFn = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const targetUser = await db.query.user.findFirst({
      where: eq(user.id, data.id),
    })

    if (targetUser?.role === "owner") {
      throw new Error("Nao e possivel remover o proprietario")
    }

    await db.delete(user).where(eq(user.id, data.id))
    return { success: true }
  })

export const Route = createFileRoute("/admin/users/")({
  loader: async () => getUsersData(),
  component: UsersPage,
})

const roleLabels: Record<string, string> = {
  owner: "Proprietario",
  staff: "Colaborador",
  admin: "Administrador",
  guest: "Hospede",
}

const roleBadgeVariant: Record<string, "default" | "secondary" | "outline"> = {
  owner: "default",
  staff: "secondary",
  admin: "default",
  guest: "outline",
}

function UsersPage() {
  const { users, currentUserId } = Route.useLoaderData()
  const router = useRouter()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja remover este usuario?")) return

    setDeletingId(id)
    try {
      await deleteUserFn({ data: { id } })
      router.invalidate()
    } catch (error) {
      alert(error instanceof Error ? error.message : "Erro ao remover usuario")
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Usuarios</h1>
          <p className="text-gray-500 mt-1">
            Gerencie os colaboradores do seu negocio
          </p>
        </div>
        <Link to="/admin/users/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Novo Colaborador
          </Button>
        </Link>
      </div>

      {users.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum usuario cadastrado
            </h3>
            <p className="text-gray-500 text-center mb-4">
              Adicione colaboradores para ajudar na gestao
            </p>
            <Link to="/admin/users/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Novo Colaborador
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {users.map((u) => (
            <Card key={u.id} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-semibold text-lg">
                    {u.name.charAt(0).toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900 truncate">
                        {u.name}
                      </h3>
                      <Badge variant={roleBadgeVariant[u.role] || "outline"}>
                        {roleLabels[u.role] || u.role}
                      </Badge>
                      {u.id === currentUserId && (
                        <Badge variant="outline" className="text-xs">
                          Voce
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 mt-1">
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        <Mail className="h-3 w-3" />
                        <span className="truncate">{u.email}</span>
                      </div>
                      {u.phone && (
                        <div className="flex items-center gap-1 text-sm text-gray-500">
                          <Phone className="h-3 w-3" />
                          <span>{u.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  {u.role !== "owner" && (
                    <div className="flex items-center gap-2">
                      <Link to="/admin/users/$id" params={{ id: u.id }}>
                        <Button variant="outline" size="icon">
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDelete(u.id)}
                        disabled={deletingId === u.id}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
