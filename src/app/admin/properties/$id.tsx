import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { db, property, amenity, propertyImage, seasonPrice, blockedDate, extraService } from "@/db"
import { eq, and, asc } from "drizzle-orm"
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
import { PropertyExtraServicesForm } from "@/components/admin/PropertyExtraServicesForm"

const getPropertyData = createServerFn({ method: "GET" })
  .inputValidator((data: { propertyId: string }) => data)
  .handler(async ({ data, request }) => {
    const tenant = await resolveTenantOrFallback(request)

    const propertyResult = await db.query.property.findFirst({
      where: and(
        eq(property.id, data.propertyId),
        eq(property.tenantId, tenant.id)
      ),
      with: {
        propertyImages: {
          orderBy: asc(propertyImage.order),
        },
        propertyAmenities: {
          with: {
            amenity: true,
          },
        },
        propertyExtraServices: {
          with: {
            extraService: true,
          },
        },
        seasonPrices: {
          orderBy: asc(seasonPrice.startDate),
        },
        blockedDates: {
          orderBy: asc(blockedDate.startDate),
        },
      },
    })

    if (!propertyResult) {
      throw new Error("Property not found")
    }

    const amenities = await db.query.amenity.findMany({
      where: eq(amenity.tenantId, tenant.id),
      orderBy: asc(amenity.category),
    })

    // Get all extra services for this tenant
    const extraServices = await db.query.extraService.findMany({
      where: and(
        eq(extraService.tenantId, tenant.id),
        eq(extraService.isActive, true)
      ),
      orderBy: asc(extraService.order),
    })

    return {
      property: {
        ...propertyResult,
        images: propertyResult.propertyImages,
        amenities: propertyResult.propertyAmenities,
        extraServices: propertyResult.propertyExtraServices,
      },
      amenities,
      extraServices,
      tenantSlug: tenant.slug,
    }
  })

export const Route = createFileRoute("/admin/properties/$id")({
  loader: async ({ params }) => getPropertyData({ data: { propertyId: params.id } }),
  component: EditPropertyPage,
})

function EditPropertyPage() {
  const { property, amenities, extraServices, tenantSlug } = Route.useLoaderData()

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
          <TabsTrigger value="services">Servicos</TabsTrigger>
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
          />
        </TabsContent>

        <TabsContent value="services">
          <PropertyExtraServicesForm
            propertyId={property.id}
            extraServices={extraServices}
            selectedServiceIds={property.extraServices.map((s) => s.extraServiceId)}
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
