import { PropertyCard } from "./PropertyCard"
import { HeroSection } from "./HeroSection"
import { TenantHeader } from "./TenantHeader"
import { WhyChooseUs } from "./WhyChooseUs"
import { AmenitiesShowcase } from "./AmenitiesShowcase"
import { Testimonials } from "./Testimonials"
import { Footer } from "./Footer"
import { useInView } from "@/hooks/useInView"
import { cn } from "@/lib/utils"

interface TenantType {
  id: string
  name: string
  slug: string
  logo: string | null
  primaryColor: string
  ownerName: string
  ownerEmail: string
  ownerPhone: string | null
}

interface PropertyImage {
  url: string
  alt: string | null
}

interface PropertySummary {
  id: string
  slug: string
  name: string
  city: string
  state: string
  basePrice: number
  shortDescription: string | null
  coverImage: string | null
  maxGuests?: number
  bedrooms?: number
  bathrooms?: number
  propertyImages: PropertyImage[]
}

interface PropertiesListPageProps {
  tenant: TenantType
  properties: PropertySummary[]
}

export function PropertiesListPage({ tenant, properties }: PropertiesListPageProps) {
  const handleSearch = (params: {
    checkIn: Date | undefined
    checkOut: Date | undefined
    guests: number
  }) => {
    // For now, just scroll to properties section
    // The search params can be used later for filtering
    console.log("Search params:", params)
  }

  return (
    <div className="min-h-screen glass-page-bg">
      {/* Header - transparent over hero */}
      <TenantHeader tenant={tenant} variant="transparent" />

      {/* Hero Section with Search */}
      <HeroSection
        tenantName={tenant.name}
        primaryColor={tenant.primaryColor}
        properties={properties}
        onSearch={handleSearch}
      />

      {/* Properties Section */}
      <PropertiesSection
        properties={properties}
        primaryColor={tenant.primaryColor}
      />

      {/* Why Choose Us Section */}
      <section id="diferenciais">
        <WhyChooseUs primaryColor={tenant.primaryColor} />
      </section>

      {/* Amenities Section */}
      <section id="comodidades">
        <AmenitiesShowcase primaryColor={tenant.primaryColor} />
      </section>

      {/* Testimonials Section */}
      <Testimonials primaryColor={tenant.primaryColor} />

      {/* Footer */}
      <Footer tenant={tenant} />
    </div>
  )
}

function PropertiesSection({
  properties,
  primaryColor,
}: {
  properties: PropertySummary[]
  primaryColor: string
}) {
  const { ref, isInView } = useInView({ threshold: 0.1 })

  return (
    <section
      id="cabanas"
      ref={ref as React.RefObject<HTMLElement>}
      className="py-20"
    >
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div
          className={cn(
            "text-center mb-16 transition-all duration-700",
            isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          )}
        >
          <h2
            className="cabin-heading-lg text-white mb-4"
            style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
          >
            Nossas Cabanas
          </h2>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Escolha sua próxima aventura entre nossas propriedades
            cuidadosamente selecionadas.
          </p>
        </div>

        {/* Properties Grid */}
        {properties.length === 0 ? (
          <div
            className={cn(
              "text-center py-16 transition-all duration-700",
              isInView ? "opacity-100" : "opacity-0"
            )}
          >
            <p className="text-white/60 text-lg">
              Nenhuma propriedade disponível no momento.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((property, index) => (
              <div
                key={property.id}
                className={cn(
                  "transition-all duration-700",
                  isInView
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-8"
                )}
                style={{
                  transitionDelay: isInView ? `${index * 100}ms` : "0ms",
                }}
              >
                <PropertyCard
                  property={property}
                  primaryColor={primaryColor}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
