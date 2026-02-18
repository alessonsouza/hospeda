import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { db, property, propertyImage, booking } from "@/db"
import { eq, asc, desc, sql } from "drizzle-orm"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Home, MapPin, Users } from "lucide-react"
import { PropertyStatusToggle } from "@/components/admin/PropertyStatusToggle"

const getPropertiesData = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    const tenant = await resolveTenantOrFallback(request)

    const properties = await db.query.property.findMany({
      where: eq(property.tenantId, tenant.id),
      with: {
        propertyImages: {
          limit: 1,
          orderBy: asc(propertyImage.order),
        },
      },
      orderBy: desc(property.createdAt),
    })

    // Get booking counts for each property
    const bookingCounts = await db
      .select({
        propertyId: booking.propertyId,
        count: sql<number>`count(*)::int`,
      })
      .from(booking)
      .where(sql`${booking.propertyId} IN (${properties.map(p => `'${p.id}'`).join(',') || "''"})`)
      .groupBy(booking.propertyId)

    const bookingCountMap = new Map(bookingCounts.map(bc => [bc.propertyId, bc.count]))

    return {
      properties: properties.map(p => ({
        ...p,
        images: p.propertyImages,
        _count: {
          bookings: bookingCountMap.get(p.id) ?? 0,
        },
      })),
      tenantId: tenant.id,
    }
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
          <h1 className="text-3xl font-bold text-white">Propriedades</h1>
          <p className="text-white/60 mt-1">Gerencie suas propriedades</p>
        </div>
        <Link to="/admin/properties/new">
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
            <Plus className="h-4 w-4 mr-2" />
            Nova Propriedade
          </Button>
        </Link>
      </div>

      {properties.length === 0 ? (
        <Card className="bg-white/10 backdrop-blur-lg border-white/15">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Home className="h-12 w-12 text-white/40 mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">
              Nenhuma propriedade cadastrada
            </h3>
            <p className="text-white/60 text-center mb-4">
              Comece cadastrando sua primeira propriedade
            </p>
            <Link to="/admin/properties/new">
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Nova Propriedade
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {properties.map((property) => (
            <Card key={property.id} className="overflow-hidden bg-white/10 backdrop-blur-lg border-white/15">
              <div className="aspect-video relative bg-white/5">
                {property.images[0] ? (
                  <img
                    src={property.images[0].url}
                    alt={property.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Home className="h-12 w-12 text-white/40" />
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <Badge
                    className={property.isPublished
                      ? "bg-emerald-500/80 text-white border-0"
                      : "bg-white/20 text-white/80 border-0"
                    }
                  >
                    {property.isPublished ? "Publicado" : "Rascunho"}
                  </Badge>
                </div>
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg text-white mb-1">
                  {property.name}
                </h3>
                <div className="flex items-center gap-1 text-white/60 text-sm mb-3">
                  <MapPin className="h-4 w-4" />
                  <span>
                    {property.city}, {property.state}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-white/70 mb-4">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{property.maxGuests} hospedes</span>
                  </div>
                  <span className="font-medium text-white">
                    {formatCurrency(property.basePrice)}/noite
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <Link to={`/admin/properties/${property.id}`}>
                    <Button variant="glass" size="sm">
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
