import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { prisma } from "@/lib/prisma"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { PropertyInfoForm } from "@/components/admin/PropertyInfoForm"
import { PropertyPricingForm } from "@/components/admin/PropertyPricingForm"
import { PropertyAmenitiesForm } from "@/components/admin/PropertyAmenitiesForm"
import { PropertyImagesForm } from "@/components/admin/PropertyImagesForm"
import { BlockedDatesManager } from "@/components/admin/BlockedDatesManager"
import { SeasonalPricesManager } from "@/components/admin/SeasonalPricesManager"

const getPropertyData = createServerFn({ method: "GET" })
  .inputValidator((data: { propertyId: string }) => data)
  .handler(async ({ data, request }) => {
    const tenant = await resolveTenantOrFallback(request)

    const property = await prisma.property.findFirst({
      where: {
        id: data.propertyId,
        tenantId: tenant.id,
      },
      include: {
        images: {
          orderBy: { order: "asc" },
        },
        amenities: {
          include: {
            amenity: true,
          },
        },
        seasonPrices: {
          orderBy: { startDate: "asc" },
        },
        blockedDates: {
          orderBy: { startDate: "asc" },
        },
      },
    })

    if (!property) {
      throw new Error("Property not found")
    }

    const amenities = await prisma.amenity.findMany({
      orderBy: { category: "asc" },
    })

    return {
      property,
      amenities,
      tenantSlug: tenant.slug,
    }
  })

export const Route = createFileRoute("/admin/properties/$id")({
  loader: async ({ params }) => getPropertyData({ data: { propertyId: params.id } }),
  component: EditPropertyPage,
})

function EditPropertyPage() {
  const { property, amenities, tenantSlug } = Route.useLoaderData()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/admin/properties">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{property.name}</h1>
          <p className="text-gray-500 mt-1">Editar propriedade</p>
        </div>
      </div>

      <Tabs defaultValue="info" className="space-y-6">
        <TabsList>
          <TabsTrigger value="info">Informacoes</TabsTrigger>
          <TabsTrigger value="images">Imagens</TabsTrigger>
          <TabsTrigger value="amenities">Comodidades</TabsTrigger>
          <TabsTrigger value="pricing">Precos</TabsTrigger>
          <TabsTrigger value="calendar">Calendario</TabsTrigger>
        </TabsList>

        <TabsContent value="info">
          <PropertyInfoForm property={property} tenantSlug={tenantSlug} />
        </TabsContent>

        <TabsContent value="images">
          <PropertyImagesForm
            property={{
              id: property.id,
              images: property.images,
            }}
          />
        </TabsContent>

        <TabsContent value="amenities">
          <PropertyAmenitiesForm
            propertyId={property.id}
            amenities={amenities}
            selectedAmenityIds={property.amenities.map((a) => a.amenityId)}
            tenantSlug={tenantSlug}
          />
        </TabsContent>

        <TabsContent value="pricing" className="space-y-6">
          <PropertyPricingForm property={property} tenantSlug={tenantSlug} />
          <SeasonalPricesManager
            propertyId={property.id}
            seasonPrices={property.seasonPrices}
            basePrice={property.basePrice}
          />
        </TabsContent>

        <TabsContent value="calendar">
          <BlockedDatesManager
            propertyId={property.id}
            blockedDates={property.blockedDates}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
