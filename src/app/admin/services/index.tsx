import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { db, extraService, propertyExtraService } from "@/db"
import { eq, asc, count } from "drizzle-orm"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Sparkles, GripVertical, Pencil, Trash2, Home } from "lucide-react"
import { useState } from "react"
import { useRouter } from "@tanstack/react-router"

const getServicesData = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    const tenant = await resolveTenantOrFallback(request)

    // Get all services for the tenant with property count
    const services = await db.query.extraService.findMany({
      where: eq(extraService.tenantId, tenant.id),
      with: {
        propertyExtraServices: true,
      },
      orderBy: asc(extraService.order),
    })

    return {
      services: services.map((s) => ({
        ...s,
        propertyCount: s.propertyExtraServices.length,
      })),
      tenantId: tenant.id,
    }
  }
)

const deleteServiceFn = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    await db.delete(extraService).where(eq(extraService.id, data.id))
    return { success: true }
  })

const toggleServiceFn = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; isActive: boolean }) => data)
  .handler(async ({ data }) => {
    await db
      .update(extraService)
      .set({
        isActive: data.isActive,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(extraService.id, data.id))

    return { success: true }
  })

export const Route = createFileRoute("/admin/services/")({
  loader: async () => getServicesData(),
  component: ServicesPage,
})

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100)
}

const categoryLabels: Record<string, string> = {
  food: "Alimentacao",
  celebration: "Celebracao",
  decoration: "Decoracao",
  convenience: "Conveniencia",
  other: "Outros",
}

const priceTypeLabels: Record<string, string> = {
  fixed: "Preco fixo",
  variable: "Preco variavel",
  quote: "Sob consulta",
}

function ServicesPage() {
  const { services } = Route.useLoaderData()
  const router = useRouter()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este servico?")) return

    setDeletingId(id)
    try {
      await deleteServiceFn({ data: { id } })
      router.invalidate()
    } finally {
      setDeletingId(null)
    }
  }

  const handleToggle = async (id: string, currentStatus: boolean) => {
    await toggleServiceFn({ data: { id, isActive: !currentStatus } })
    router.invalidate()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Servicos Extras</h1>
          <p className="text-gray-500 mt-1">
            Catalogo de experiencias adicionais para seus hospedes
          </p>
        </div>
        <Link to="/admin/services/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Novo Servico
          </Button>
        </Link>
      </div>

      {services.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Sparkles className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum servico cadastrado
            </h3>
            <p className="text-gray-500 text-center mb-4">
              Crie experiencias exclusivas para seus hospedes
            </p>
            <Link to="/admin/services/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Novo Servico
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {services.map((service) => (
            <Card key={service.id} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  {/* Drag Handle */}
                  <div className="text-gray-400 cursor-move">
                    <GripVertical className="h-5 w-5" />
                  </div>

                  {/* Icon/Emoji */}
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-2xl">
                    {service.icon || "✨"}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900 truncate">
                        {service.name}
                      </h3>
                      <Badge variant={service.isActive ? "default" : "secondary"}>
                        {service.isActive ? "Ativo" : "Inativo"}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500 truncate">
                      {service.description}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-emerald-600 font-medium">
                        {service.propertyCount}{" "}
                        {service.propertyCount === 1
                          ? "propriedade"
                          : "propriedades"}
                      </span>
                      <span className="text-gray-300">•</span>
                      <span className="text-xs text-gray-400">
                        {categoryLabels[service.category] || service.category}
                      </span>
                      <span className="text-gray-300">•</span>
                      <span className="text-xs text-gray-400">
                        {priceTypeLabels[service.priceType] || service.priceType}
                      </span>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="text-right">
                    {service.priceType === "quote" ? (
                      <span className="text-sm text-gray-500">Sob consulta</span>
                    ) : service.price ? (
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(service.price)}
                      </span>
                    ) : (
                      <span className="text-sm text-gray-500">-</span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggle(service.id, service.isActive)}
                    >
                      {service.isActive ? "Desativar" : "Ativar"}
                    </Button>
                    <Link
                      to="/admin/services/$id"
                      params={{ id: service.id }}
                    >
                      <Button variant="outline" size="icon">
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDelete(service.id)}
                      disabled={deletingId === service.id}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
