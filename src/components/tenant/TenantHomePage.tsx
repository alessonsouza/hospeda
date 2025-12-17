import { Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { prisma } from "@/lib/prisma"
import { PropertyGallery } from "./PropertyGallery"
import { PropertyInfo } from "./PropertyInfo"
import { AmenitiesList } from "./AmenitiesList"
import { BookingWidget } from "./BookingWidget"
import { MapPin, Phone, Mail } from "lucide-react"

interface TenantHomePageProps {
  tenantSlug: string
}

export const getTenantPageData = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string }) => data)
  .handler(async ({ data }) => {
    const tenant = await prisma.tenant.findUnique({
      where: { slug: data.slug },
    })

    if (!tenant) {
      return null
    }

    const property = await prisma.property.findFirst({
      where: {
        tenantId: tenant.id,
        isPublished: true,
        isActive: true,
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
      },
    })

    if (!property) {
      return {
        tenant: {
          id: tenant.id,
          name: tenant.name,
          slug: tenant.slug,
          logo: tenant.logo,
          primaryColor: tenant.primaryColor,
          ownerName: tenant.ownerName,
          ownerEmail: tenant.ownerEmail,
          ownerPhone: tenant.ownerPhone,
        },
        property: null,
      }
    }

    return {
      tenant: {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        logo: tenant.logo,
        primaryColor: tenant.primaryColor,
        ownerName: tenant.ownerName,
        ownerEmail: tenant.ownerEmail,
        ownerPhone: tenant.ownerPhone,
      },
      property: {
        id: property.id,
        name: property.name,
        description: property.description,
        address: property.address,
        city: property.city,
        state: property.state,
        zipCode: property.zipCode,
        latitude: property.latitude,
        longitude: property.longitude,
        maxGuests: property.maxGuests,
        bedrooms: property.bedrooms,
        beds: property.beds,
        bathrooms: property.bathrooms,
        basePrice: property.basePrice,
        cleaningFee: property.cleaningFee,
        extraGuestFee: property.extraGuestFee,
        minGuestsForFee: property.minGuestsForFee,
        minNights: property.minNights,
        checkInTime: property.checkInTime,
        checkOutTime: property.checkOutTime,
        advanceNotice: property.advanceNotice,
        images: property.images.map((img) => ({
          id: img.id,
          url: img.url,
          alt: img.alt,
          isCover: img.isCover,
        })),
        amenities: property.amenities.map((pa) => ({
          id: pa.amenity.id,
          name: pa.amenity.name,
          icon: pa.amenity.icon,
          category: pa.amenity.category,
        })),
      },
    }
  })

type TenantData = Awaited<ReturnType<typeof getTenantPageData>>

export function TenantHomePage({ data }: { data: NonNullable<TenantData> }) {
  const { tenant, property } = data

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col">
        <TenantHeader tenant={tenant} />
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
      <TenantHeader tenant={tenant} />

      <main className="flex-1 bg-gray-50">
        {/* Hero com galeria */}
        <section className="bg-white">
          <div className="container mx-auto px-4 py-6">
            <PropertyGallery
              images={property.images}
              propertyName={property.name}
            />
          </div>
        </section>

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

function TenantHeader({ tenant }: { tenant: TenantType }) {
  return (
    <header className="border-b bg-white sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          {tenant.logo ? (
            <img src={tenant.logo} alt={tenant.name} className="h-10" />
          ) : (
            <span
              className="text-xl font-bold"
              style={{ color: tenant.primaryColor }}
            >
              {tenant.name}
            </span>
          )}
        </Link>
        <nav className="flex items-center gap-6">
          <Link
            to="/"
            className="text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            Inicio
          </Link>
          <a
            href="#comodidades"
            className="text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            Comodidades
          </a>
          <a
            href="#localizacao"
            className="text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            Localizacao
          </a>
          <a
            href="#reservar"
            className="rounded-md px-4 py-2 text-sm font-medium text-white transition-colors"
            style={{ backgroundColor: tenant.primaryColor }}
          >
            Reservar
          </a>
        </nav>
      </div>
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
