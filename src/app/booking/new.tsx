import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { db, property, propertyImage } from "@/db"
import { eq, and, asc } from "drizzle-orm"
import { calculatePrice } from "@/lib/services/pricing.service"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { format, differenceInDays } from "date-fns"
import { ptBR } from "date-fns/locale"
import { ArrowLeft, MapPin, Calendar, Users, Sparkles, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BookingCheckoutForm } from "@/components/booking/BookingCheckoutForm"
import { ExtraServicesSelector, type SelectedExtraService } from "@/components/booking/ExtraServicesSelector"
import { useState } from "react"

interface BookingSearchParams {
  propertyId: string
  checkIn: string
  checkOut: string
  guests: number
}

const getBookingData = createServerFn({ method: "GET" })
  .inputValidator((data: BookingSearchParams) => data)
  .handler(async ({ request, data }) => {
    const tenant = await resolveTenantOrFallback(request)

    const { propertyId, checkIn: checkInStr, checkOut: checkOutStr, guests } = data

    const propertyResult = await db.query.property.findFirst({
      where: and(
        eq(property.id, propertyId),
        eq(property.tenantId, tenant.id),
        eq(property.isPublished, true),
        eq(property.isActive, true)
      ),
      with: {
        propertyImages: {
          orderBy: asc(propertyImage.order),
        },
        seasonPrices: true,
        propertyExtraServices: {
          with: {
            extraService: true,
          },
        },
      },
    })

    if (!propertyResult) {
      throw new Error("Property not found")
    }

    // Get active extra services for this property from the linking table
    const extraServices = propertyResult.propertyExtraServices
      .filter(pes => pes.extraService.isActive)
      .map(pes => pes.extraService)
      .sort((a, b) => a.order - b.order)

    // Get cover image
    const coverImage = propertyResult.propertyImages.find(img => img.isCover) || propertyResult.propertyImages[0]

    const checkIn = new Date(checkInStr)
    const checkOut = new Date(checkOutStr)

    const pricing = await calculatePrice(propertyId, checkIn, checkOut, guests)

    if (!pricing) {
      throw new Error("Error calculating price")
    }

    return {
      tenant: {
        id: tenant.id,
        slug: tenant.slug,
        name: tenant.name,
        primaryColor: tenant.primaryColor,
      },
      property: {
        id: propertyResult.id,
        name: propertyResult.name,
        city: propertyResult.city,
        state: propertyResult.state,
        image: coverImage?.url || null,
      },
      checkIn: checkIn.toISOString(),
      checkOut: checkOut.toISOString(),
      guests,
      pricing: {
        nightlyRate: pricing.averageNightlyRate,
        subtotal: pricing.subtotal,
        cleaningFee: pricing.cleaningFee,
        extraGuestFee: pricing.extraGuestFee,
        total: pricing.total,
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
      ownerPhone: tenant.ownerPhone,
    }
  }
)

export const Route = createFileRoute("/booking/new")({
  validateSearch: (search): BookingSearchParams => ({
    propertyId: (search.propertyId as string) || "",
    checkIn: (search.checkIn as string) || "",
    checkOut: (search.checkOut as string) || "",
    guests: typeof search.guests === "number" ? search.guests : 1,
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    if (!deps.propertyId || !deps.checkIn || !deps.checkOut) {
      throw new Error("Missing required parameters")
    }
    return getBookingData({ data: deps })
  },
  component: BookingNewPage,
})

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100)
}

function BookingNewPage() {
  const { tenant, property, checkIn, checkOut, guests, pricing, extraServices, ownerPhone } =
    Route.useLoaderData()

  const [selectedServices, setSelectedServices] = useState<SelectedExtraService[]>([])

  const nights = differenceInDays(new Date(checkOut), new Date(checkIn))

  // Calculate extra services total
  const extraServicesTotal = selectedServices.reduce((acc, s) => {
    return acc + s.price * s.quantity
  }, 0)

  // Total with extra services
  const grandTotal = pricing.total + extraServicesTotal

  return (
    <div
      className="min-h-screen glass-page-bg"
      style={{ "--primary-color": tenant.primaryColor } as React.CSSProperties}
    >
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Link to="/">
            <Button variant="glass" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-semibold text-white">
            Finalizar Reserva
          </h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* Extra Services Selector */}
            {extraServices && extraServices.length > 0 && (
              <ExtraServicesSelector
                services={extraServices}
                selectedServices={selectedServices}
                onSelectionChange={setSelectedServices}
                primaryColor={tenant.primaryColor}
              />
            )}

            {/* Checkout Form */}
            <BookingCheckoutForm
              propertyId={property.id}
              checkIn={new Date(checkIn)}
              checkOut={new Date(checkOut)}
              guests={guests}
              total={grandTotal}
              tenantSlug={tenant.slug}
              primaryColor={tenant.primaryColor}
              extraServices={selectedServices}
            />
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-8 bg-white/10 backdrop-blur-xl border-white/15">
              <CardHeader>
                <CardTitle className="text-white">Resumo da Reserva</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  {property.image && (
                    <img
                      src={property.image}
                      alt={property.name}
                      className="w-24 h-24 rounded-lg object-cover"
                    />
                  )}
                  <div>
                    <h3 className="font-semibold text-white">
                      {property.name}
                    </h3>
                    <div className="flex items-center gap-1 text-white/60 text-sm">
                      <MapPin className="h-4 w-4" />
                      <span>
                        {property.city}, {property.state}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm text-white/80">
                    <Calendar className="h-4 w-4 text-white/50" />
                    <span>
                      {format(new Date(checkIn), "dd/MM/yyyy", { locale: ptBR })} -{" "}
                      {format(new Date(checkOut), "dd/MM/yyyy", { locale: ptBR })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-white/80">
                    <Users className="h-4 w-4 text-white/50" />
                    <span>
                      {guests} {guests === 1 ? "hospede" : "hospedes"}
                    </span>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">
                      {formatCurrency(pricing.nightlyRate)} x {nights} noites
                    </span>
                    <span className="text-white">{formatCurrency(pricing.subtotal)}</span>
                  </div>
                  {pricing.cleaningFee > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-white/60">Taxa de limpeza</span>
                      <span className="text-white">{formatCurrency(pricing.cleaningFee)}</span>
                    </div>
                  )}
                  {pricing.extraGuestFee > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-white/60">Hospedes extras</span>
                      <span className="text-white">{formatCurrency(pricing.extraGuestFee)}</span>
                    </div>
                  )}

                  {/* Selected Extra Services */}
                  {selectedServices.length > 0 && (
                    <div className="pt-2 border-t border-white/10 space-y-2">
                      <div className="flex items-center gap-1 text-sm text-white/60">
                        <Sparkles className="h-3 w-3" />
                        <span>Experiencias</span>
                      </div>
                      {selectedServices.map((selected) => {
                        const service = extraServices.find(
                          (s) => s.id === selected.serviceId
                        )
                        if (!service) return null
                        return (
                          <div
                            key={selected.serviceId}
                            className="flex justify-between text-sm"
                          >
                            <span className="text-white/60">
                              {service.icon} {service.name}
                              {selected.quantity > 1 && ` (x${selected.quantity})`}
                            </span>
                            <span className="text-white">
                              {formatCurrency(selected.price * selected.quantity)}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  <div className="flex justify-between font-semibold pt-2 border-t border-white/10 text-white">
                    <span>Total</span>
                    <span>{formatCurrency(grandTotal)}</span>
                  </div>
                </div>

                {/* WhatsApp notice for post-booking services */}
                {ownerPhone && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-xs text-white/50 flex items-start gap-2">
                      <MessageCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                      <span>
                        Quer adicionar mais experiencias apos a reserva?
                        <a
                          href={`https://wa.me/${ownerPhone.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-1 underline"
                          style={{ color: tenant.primaryColor }}
                        >
                          Entre em contato pelo WhatsApp
                        </a>
                      </span>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
