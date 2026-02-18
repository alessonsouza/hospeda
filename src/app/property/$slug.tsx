import { createFileRoute, notFound } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { db, tenant, property, propertyImage } from "@/db"
import { eq, and, asc } from "drizzle-orm"
import { resolveTenant } from "@/lib/tenant"
import { TenantHomePage } from "@/components/tenant/TenantHomePage"

const getPropertyBySlug = createServerFn({ method: "GET" })
  .inputValidator((data: { propertySlug: string; tenantSlug: string }) => data)
  .handler(async ({ data }) => {
    const tenantResult = await db.query.tenant.findFirst({
      where: eq(tenant.slug, data.tenantSlug),
    })

    if (!tenantResult) {
      return null
    }

    const propertyResult = await db.query.property.findFirst({
      where: and(
        eq(property.tenantId, tenantResult.id),
        eq(property.slug, data.propertySlug),
        eq(property.isPublished, true),
        eq(property.isActive, true)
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
      },
    })

    if (!propertyResult) {
      return null
    }

    // Get active extra services for this property from the linking table
    const extraServices = propertyResult.propertyExtraServices
      .filter(pes => pes.extraService.isActive)
      .map(pes => pes.extraService)
      .sort((a, b) => a.order - b.order)

    return {
      tenant: {
        id: tenantResult.id,
        name: tenantResult.name,
        slug: tenantResult.slug,
        logo: tenantResult.logo,
        primaryColor: tenantResult.primaryColor,
        ownerName: tenantResult.ownerName,
        ownerEmail: tenantResult.ownerEmail,
        ownerPhone: tenantResult.ownerPhone,
      },
      property: {
        id: propertyResult.id,
        name: propertyResult.name,
        slug: propertyResult.slug,
        description: propertyResult.description,
        address: propertyResult.address,
        city: propertyResult.city,
        state: propertyResult.state,
        zipCode: propertyResult.zipCode,
        latitude: propertyResult.latitude,
        longitude: propertyResult.longitude,
        maxGuests: propertyResult.maxGuests,
        bedrooms: propertyResult.bedrooms,
        beds: propertyResult.beds,
        bathrooms: propertyResult.bathrooms,
        basePrice: propertyResult.basePrice,
        cleaningFee: propertyResult.cleaningFee,
        extraGuestFee: propertyResult.extraGuestFee,
        minGuestsForFee: propertyResult.minGuestsForFee,
        minNights: propertyResult.minNights,
        checkInTime: propertyResult.checkInTime,
        checkOutTime: propertyResult.checkOutTime,
        advanceNotice: propertyResult.advanceNotice,
        images: propertyResult.propertyImages.map((img) => ({
          id: img.id,
          url: img.url,
          alt: img.alt,
          isCover: img.isCover,
        })),
        amenities: propertyResult.propertyAmenities.map((pa) => ({
          id: pa.amenity.id,
          name: pa.amenity.name,
          icon: pa.amenity.icon,
          category: pa.amenity.category,
        })),
      },
      extraServices: extraServices.map((s) => ({
        id: s.id,
        name: s.name,
        description: s.description,
        price: s.price,
        priceType: s.priceType,
        icon: s.icon,
        image: s.image,
        category: s.category,
      })),
    }
  })

const resolveTenantSlug = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    const tenantResult = await resolveTenant(request)
    if (!tenantResult) {
      // Fallback to first tenant for development
      const firstTenant = await db.query.tenant.findFirst()
      return firstTenant?.slug ?? null
    }
    return tenantResult.slug
  }
)

export const Route = createFileRoute("/property/$slug")({
  loader: async ({ params, request }) => {
    const tenantSlug = await resolveTenantSlug({ request })

    if (!tenantSlug) {
      throw notFound()
    }

    const data = await getPropertyBySlug({
      data: { propertySlug: params.slug, tenantSlug },
    })

    if (!data) {
      throw notFound()
    }

    return data
  },
  component: PropertyDetailPage,
  notFoundComponent: () => (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Propriedade nao encontrada
        </h1>
        <p className="text-gray-600">
          A propriedade que voce esta procurando nao existe ou nao esta disponivel.
        </p>
      </div>
    </div>
  ),
})

function PropertyDetailPage() {
  const data = Route.useLoaderData()
  return <TenantHomePage data={data} />
}
