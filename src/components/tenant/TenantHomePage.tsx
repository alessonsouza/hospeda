import { useState, useEffect } from "react"
import { Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { db, tenant, property, propertyImage } from "@/db"
import { eq, and, asc } from "drizzle-orm"
import { HeroCarousel } from "./HeroCarousel"
import { PropertyGallery } from "./PropertyGallery"
import { PropertyInfo } from "./PropertyInfo"
import { AmenitiesList } from "./AmenitiesList"
import { BookingWidget } from "./BookingWidget"
import { ExtraServices } from "./ExtraServices"
import { MapPin, Phone, Mail, Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface TenantHomePageProps {
  tenantSlug: string
}

export const getTenantPageData = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string }) => data)
  .handler(async ({ data }) => {
    const tenantResult = await db.query.tenant.findFirst({
      where: eq(tenant.slug, data.slug),
    })

    if (!tenantResult) {
      return null
    }

    const propertyResult = await db.query.property.findFirst({
      where: and(
        eq(property.tenantId, tenantResult.id),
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
        property: null,
        extraServices: [],
      }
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

type TenantData = Awaited<ReturnType<typeof getTenantPageData>>

export function TenantHomePage({ data }: { data: NonNullable<TenantData> }) {
  const { tenant, property, extraServices } = data

  const scrollToBooking = () => {
    document.getElementById("reservar")?.scrollIntoView({ behavior: "smooth" })
  }

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col">
        <TenantHeader tenant={tenant} isTransparent={false} />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Em breve!
            </h1>
            <p className="text-gray-600">
              Esta propriedade ainda esta sendo preparada.
            </p>
          </div>
        </main>
        <TenantFooter tenant={tenant} />
      </div>
    )
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ "--primary-color": tenant.primaryColor } as React.CSSProperties}
    >
      {/* Navbar transparente sobre o carrossel */}
      <TenantHeader tenant={tenant} isTransparent={true} />

      {/* Hero Carousel - Fullscreen */}
      <HeroCarousel
        images={property.images}
        title={property.name}
        subtitle={property.description.split("\n")[0].substring(0, 100) + "..."}
        location={`${property.city}, ${property.state}`}
        primaryColor={tenant.primaryColor}
        onReserveClick={scrollToBooking}
      />

      <main className="flex-1 bg-gray-50">
        {/* Galeria de fotos grid */}
        <section className="bg-white py-12">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Galeria de Fotos
            </h2>
            <PropertyGallery
              images={property.images}
              propertyName={property.name}
            />
          </div>
        </section>

        {/* Servicos Extras */}
        {extraServices && extraServices.length > 0 && (
          <div id="experiencias">
            <ExtraServices
              services={extraServices}
              primaryColor={tenant.primaryColor}
            />
          </div>
        )}

        {/* Conteudo principal */}
        <section className="py-8">
          <div className="container mx-auto px-4">
            <div className="grid gap-8 lg:grid-cols-3">
              {/* Coluna principal */}
              <div className="lg:col-span-2 space-y-8">
                {/* Titulo e localizacao */}
                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <h1 className="text-3xl font-bold text-gray-900">
                    {property.name}
                  </h1>
                  <div className="flex items-center gap-2 mt-2 text-gray-600">
                    <MapPin className="h-4 w-4" />
                    <span>
                      {property.city}, {property.state}
                    </span>
                  </div>

                  <div className="mt-6">
                    <PropertyInfo
                      maxGuests={property.maxGuests}
                      bedrooms={property.bedrooms}
                      beds={property.beds}
                      bathrooms={property.bathrooms}
                      checkInTime={property.checkInTime}
                      checkOutTime={property.checkOutTime}
                    />
                  </div>
                </div>

                {/* Descricao */}
                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Sobre o espaco
                  </h2>
                  <div className="prose prose-gray max-w-none">
                    {property.description.split("\n").map((paragraph, index) => (
                      <p key={index} className="text-gray-600 mb-4">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>

                {/* Comodidades */}
                <div
                  id="comodidades"
                  className="bg-white rounded-lg p-6 shadow-sm"
                >
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Comodidades
                  </h2>
                  <AmenitiesList amenities={property.amenities} />
                </div>

                {/* Localizacao */}
                <div
                  id="localizacao"
                  className="bg-white rounded-lg p-6 shadow-sm"
                >
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Localizacao
                  </h2>
                  <div className="flex items-start gap-2 mb-4">
                    <MapPin className="h-5 w-5 text-gray-500 mt-0.5" />
                    <div>
                      <p className="text-gray-700">{property.address}</p>
                      <p className="text-gray-600">
                        {property.city}, {property.state}
                        {property.zipCode && ` - ${property.zipCode}`}
                      </p>
                    </div>
                  </div>

                  {property.latitude && property.longitude && (
                    <div className="aspect-video rounded-lg overflow-hidden bg-gray-200">
                      <iframe
                        src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${property.latitude},${property.longitude}&zoom=14`}
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      />
                    </div>
                  )}
                </div>

                {/* Regras */}
                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Regras da casa
                  </h2>
                  <ul className="space-y-2 text-gray-600">
                    <li>Check-in a partir das {property.checkInTime}</li>
                    <li>Check-out ate as {property.checkOutTime}</li>
                    <li>Minimo de {property.minNights} noites</li>
                    <li>Maximo de {property.maxGuests} hospedes</li>
                    {property.advanceNotice > 0 && (
                      <li>
                        Reservas com pelo menos {property.advanceNotice} dias de
                        antecedencia
                      </li>
                    )}
                  </ul>
                </div>
              </div>

              {/* Coluna lateral - Widget de reserva */}
              <div id="reservar" className="lg:col-span-1">
                <BookingWidget
                  propertyId={property.id}
                  basePrice={property.basePrice}
                  cleaningFee={property.cleaningFee}
                  extraGuestFee={property.extraGuestFee}
                  minGuestsForFee={property.minGuestsForFee}
                  maxGuests={property.maxGuests}
                  minNights={property.minNights}
                  primaryColor={tenant.primaryColor}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <TenantFooter tenant={tenant} />
    </div>
  )
}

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

function TenantHeader({
  tenant,
  isTransparent,
}: {
  tenant: TenantType
  isTransparent: boolean
}) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (!isTransparent) return

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [isTransparent])

  const showSolidBg = !isTransparent || isScrolled

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        showSolidBg
          ? "bg-white/95 backdrop-blur-sm border-b shadow-sm"
          : "bg-transparent"
      )}
    >
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          {tenant.logo ? (
            <img
              src={tenant.logo}
              alt={tenant.name}
              className={cn("h-10 transition-all", !showSolidBg && "brightness-0 invert")}
            />
          ) : (
            <span
              className={cn(
                "text-xl font-bold transition-colors",
                showSolidBg ? "" : "text-white"
              )}
              style={{ color: showSolidBg ? tenant.primaryColor : undefined }}
            >
              {tenant.name}
            </span>
          )}
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <a
            href="#"
            className={cn(
              "text-sm font-medium transition-colors",
              showSolidBg
                ? "text-gray-600 hover:text-gray-900"
                : "text-white/90 hover:text-white"
            )}
          >
            Inicio
          </a>
          <a
            href="#experiencias"
            className={cn(
              "text-sm font-medium transition-colors",
              showSolidBg
                ? "text-gray-600 hover:text-gray-900"
                : "text-white/90 hover:text-white"
            )}
          >
            Experiencias
          </a>
          <a
            href="#comodidades"
            className={cn(
              "text-sm font-medium transition-colors",
              showSolidBg
                ? "text-gray-600 hover:text-gray-900"
                : "text-white/90 hover:text-white"
            )}
          >
            Comodidades
          </a>
          <a
            href="#localizacao"
            className={cn(
              "text-sm font-medium transition-colors",
              showSolidBg
                ? "text-gray-600 hover:text-gray-900"
                : "text-white/90 hover:text-white"
            )}
          >
            Localizacao
          </a>
          <a
            href="#reservar"
            className="rounded-full px-6 py-2 text-sm font-medium text-white transition-all hover:scale-105"
            style={{ backgroundColor: tenant.primaryColor }}
          >
            Reservar
          </a>
        </nav>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className={cn(
            "md:hidden p-2 rounded-lg transition-colors",
            showSolidBg ? "text-gray-900" : "text-white"
          )}
        >
          {isMobileMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t shadow-lg">
          <nav className="container mx-auto px-4 py-4 flex flex-col gap-4">
            <a
              href="#"
              className="text-gray-600 hover:text-gray-900 font-medium"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Inicio
            </a>
            <a
              href="#experiencias"
              className="text-gray-600 hover:text-gray-900 font-medium"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Experiencias
            </a>
            <a
              href="#comodidades"
              className="text-gray-600 hover:text-gray-900 font-medium"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Comodidades
            </a>
            <a
              href="#localizacao"
              className="text-gray-600 hover:text-gray-900 font-medium"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Localizacao
            </a>
            <a
              href="#reservar"
              className="rounded-full px-6 py-3 text-center font-medium text-white"
              style={{ backgroundColor: tenant.primaryColor }}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Reservar
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}

function TenantFooter({ tenant }: { tenant: TenantType }) {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="text-lg font-semibold mb-4">{tenant.name}</h3>
            <p className="text-gray-400 text-sm">
              Sua estadia perfeita te espera. Reserve agora e viva momentos
              inesqueciveis.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Contato</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              {tenant.ownerPhone && (
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  <a
                    href={`tel:${tenant.ownerPhone}`}
                    className="hover:text-white"
                  >
                    {tenant.ownerPhone}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <a
                  href={`mailto:${tenant.ownerEmail}`}
                  className="hover:text-white"
                >
                  {tenant.ownerEmail}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Redes Sociais</h3>
            <p className="text-sm text-gray-400">
              Siga-nos nas redes sociais para novidades e promocoes.
            </p>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} {tenant.name}. Todos os direitos
          reservados.
          <br />
          <span className="text-xs">
            Powered by{" "}
            <a
              href="https://hospeda.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-500 hover:text-emerald-400"
            >
              Hospeda
            </a>
          </span>
        </div>
      </div>
    </footer>
  )
}
