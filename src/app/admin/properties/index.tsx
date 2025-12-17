import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { prisma } from "@/lib/prisma"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Home, MapPin, Users } from "lucide-react"
import { PropertyStatusToggle } from "@/components/admin/PropertyStatusToggle"

const getPropertiesData = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    const tenant = await resolveTenantOrFallback(request)

    const properties = await prisma.property.findMany({
      where: { tenantId: tenant.id },
      include: {
        images: {
          take: 1,
          orderBy: { order: "asc" },
        },
        _count: {
          select: { bookings: true },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return { properties, tenantId: tenant.id }
  }
)

export const Route = createFileRoute("/admin/properties/")({
  loader: async () => getPropertiesData(),
  component: PropertiesPage,
})

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100)
}

function PropertiesPage() {
  const { properties } = Route.useLoaderData()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Propriedades</h1>
          <p className="text-gray-500 mt-1">Gerencie suas propriedades</p>
        </div>
        <Link to="/admin/properties/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Nova Propriedade
          </Button>
        </Link>
      </div>

      {properties.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Home className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhuma propriedade cadastrada
            </h3>
            <p className="text-gray-500 text-center mb-4">
              Comece cadastrando sua primeira propriedade
            </p>
            <Link to="/admin/properties/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Nova Propriedade
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {properties.map((property) => (
            <Card key={property.id} className="overflow-hidden">
              <div className="aspect-video relative bg-gray-200">
                {property.images[0] ? (
                  <img
                    src={property.images[0].url}
                    alt={property.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Home className="h-12 w-12 text-gray-400" />
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <Badge variant={property.isPublished ? "default" : "secondary"}>
                    {property.isPublished ? "Publicado" : "Rascunho"}
                  </Badge>
                </div>
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg text-gray-900 mb-1">
                  {property.name}
                </h3>
                <div className="flex items-center gap-1 text-gray-500 text-sm mb-3">
                  <MapPin className="h-4 w-4" />
                  <span>
                    {property.city}, {property.state}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{property.maxGuests} hospedes</span>
                  </div>
                  <span className="font-medium">
                    {formatCurrency(property.basePrice)}/noite
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <Link to={`/admin/properties/${property.id}`}>
                    <Button variant="outline" size="sm">
                      Editar
                    </Button>
                  </Link>
                  <PropertyStatusToggle
                    propertyId={property.id}
                    isPublished={property.isPublished}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
