import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { prisma } from "@/lib/prisma"
import { calculatePrice } from "@/lib/services/pricing.service"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { format, differenceInDays } from "date-fns"
import { ptBR } from "date-fns/locale"
import { ArrowLeft, MapPin, Calendar, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BookingCheckoutForm } from "@/components/booking/BookingCheckoutForm"

const getBookingData = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    const tenant = await resolveTenantOrFallback(request)

    // Get params from URL
    const url = new URL(request.url)
    const propertyId = url.searchParams.get("propertyId")
    const checkInStr = url.searchParams.get("checkIn")
    const checkOutStr = url.searchParams.get("checkOut")
    const guestsStr = url.searchParams.get("guests")

    if (!propertyId || !checkInStr || !checkOutStr || !guestsStr) {
      throw new Error("Missing required parameters")
    }

    const property = await prisma.property.findFirst({
      where: {
        id: propertyId,
        tenantId: tenant.id,
        isPublished: true,
        isActive: true,
      },
      include: {
        images: {
          take: 1,
          where: { isCover: true },
        },
        seasonPrices: true,
      },
    })

    if (!property) {
      throw new Error("Property not found")
    }

    const checkIn = new Date(checkInStr)
    const checkOut = new Date(checkOutStr)
    const guests = parseInt(guestsStr, 10)

    const pricing = calculatePrice(property, checkIn, checkOut, guests)

    return {
      tenant: {
        id: tenant.id,
        slug: tenant.slug,
        name: tenant.name,
        primaryColor: tenant.primaryColor,
      },
      property: {
        id: property.id,
        name: property.name,
        city: property.city,
        state: property.state,
        image: property.images[0]?.url || null,
      },
      checkIn,
      checkOut,
      guests,
      pricing,
    }
  }
)

export const Route = createFileRoute("/booking/new")({
  validateSearch: (search) => ({
    propertyId: search.propertyId as string,
    checkIn: search.checkIn as string,
    checkOut: search.checkOut as string,
    guests: search.guests as string,
  }),
  loader: async () => getBookingData(),
  component: BookingNewPage,
})

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100)
}

function BookingNewPage() {
  const { tenant, property, checkIn, checkOut, guests, pricing } =
    Route.useLoaderData()

  const nights = differenceInDays(new Date(checkOut), new Date(checkIn))

  return (
    <div
      className="min-h-screen bg-gray-50"
      style={{ "--primary-color": tenant.primaryColor } as React.CSSProperties}
    >
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Link to="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-semibold text-gray-900">
            Finalizar Reserva
          </h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <BookingCheckoutForm
              propertyId={property.id}
              checkIn={new Date(checkIn)}
              checkOut={new Date(checkOut)}
              guests={guests}
              total={pricing.total}
              tenantSlug={tenant.slug}
              primaryColor={tenant.primaryColor}
            />
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Resumo da Reserva</CardTitle>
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
                    <h3 className="font-semibold text-gray-900">
                      {property.name}
                    </h3>
                    <div className="flex items-center gap-1 text-gray-500 text-sm">
                      <MapPin className="h-4 w-4" />
                      <span>
                        {property.city}, {property.state}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span>
                      {format(new Date(checkIn), "dd/MM/yyyy", { locale: ptBR })} -{" "}
                      {format(new Date(checkOut), "dd/MM/yyyy", { locale: ptBR })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span>
                      {guests} {guests === 1 ? "hospede" : "hospedes"}
                    </span>
                  </div>
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {formatCurrency(pricing.nightlyRate)} x {nights} noites
                    </span>
                    <span>{formatCurrency(pricing.subtotal)}</span>
                  </div>
                  {pricing.cleaningFee > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Taxa de limpeza</span>
                      <span>{formatCurrency(pricing.cleaningFee)}</span>
                    </div>
                  )}
                  {pricing.extraGuestFee > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Hospedes extras</span>
                      <span>{formatCurrency(pricing.extraGuestFee)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold pt-2 border-t">
                    <span>Total</span>
                    <span>{formatCurrency(pricing.total)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
