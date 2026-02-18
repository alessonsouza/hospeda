import { createFileRoute, redirect } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { db, tenant, property, propertyImage } from "@/db"
import { eq, and, asc } from "drizzle-orm"
import { resolveTenant } from "@/lib/tenant"
import { MarketingPage } from "@/components/marketing/MarketingPage"
import { PropertiesListPage } from "@/components/tenant/PropertiesListPage"

const getHomeData = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    const tenantResult = await resolveTenant(request)
    if (!tenantResult) {
      return { type: "marketing" as const }
    }

    // Buscar TODAS as propriedades publicadas do tenant
    const properties = await db.query.property.findMany({
      where: and(
        eq(property.tenantId, tenantResult.id),
        eq(property.isPublished, true),
        eq(property.isActive, true)
      ),
      with: {
        propertyImages: {
          orderBy: asc(propertyImage.order),
        },
      },
      orderBy: asc(property.name),
    })

    return {
      type: "tenant" as const,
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
      properties: properties.map((p) => {
        const coverImage = p.propertyImages.find((img) => img.isCover) || p.propertyImages[0]
        return {
          id: p.id,
          slug: p.slug,
          name: p.name,
          city: p.city,
          state: p.state,
          basePrice: p.basePrice,
          shortDescription: p.shortDescription,
          coverImage: coverImage?.url || null,
          // Additional data for property cards
          maxGuests: p.maxGuests,
          bedrooms: p.bedrooms,
          bathrooms: p.bathrooms,
          // All images for hero carousel
          propertyImages: p.propertyImages.map((img) => ({
            url: img.url,
            alt: img.alt,
          })),
        }
      }),
    }
  }
)

export const Route = createFileRoute("/")({
  loader: async () => {
    const data = await getHomeData()

    // Se for tenant com apenas 1 propriedade, redireciona para ela
    if (data.type === "tenant" && data.properties.length === 1) {
      throw redirect({ to: `/property/${data.properties[0].slug}` })
    }

    return data
  },
  component: HomePage,
})

function HomePage() {
  const result = Route.useLoaderData()

  if (result.type === "tenant") {
    return (
      <PropertiesListPage
        tenant={result.tenant}
        properties={result.properties}
      />
    )
  }

  return <MarketingPage />
}
