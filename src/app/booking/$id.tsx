import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { db, booking, propertyImage } from "@/db"
import { eq, asc } from "drizzle-orm"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { CheckCircle, MapPin, Calendar, Users, Phone, Mail, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CopyButton } from "@/components/booking/CopyButton"

const getBookingConfirmation = createServerFn({ method: "GET" })
  .inputValidator((data: { bookingId: string }) => data)
  .handler(async ({ data }) => {
    const bookingResult = await db.query.booking.findFirst({
      where: eq(booking.id, data.bookingId),
      with: {
        property: {
          with: {
            tenant: true,
            propertyImages: {
              orderBy: asc(propertyImage.order),
            },
          },
        },
      },
    })

    if (!bookingResult) {
      throw new Error("Booking not found")
    }

    // Get cover image
    const coverImage = bookingResult.property.propertyImages.find(img => img.isCover) || bookingResult.property.propertyImages[0]

    return {
      booking: {
        ...bookingResult,
        totalPrice: bookingResult.total,
        property: {
          ...bookingResult.property,
          images: coverImage ? [coverImage] : [],
        },
      },
    }
  })

export const Route = createFileRoute("/booking/$id")({
  loader: async ({ params }) =>
    getBookingConfirmation({ data: { bookingId: params.id } }),
  component: BookingConfirmationPage,
})

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100)
}

function BookingConfirmationPage() {
  const { booking } = Route.useLoaderData()
  const { property } = booking
  const { tenant } = property

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
    completed: "bg-blue-100 text-blue-800",
  }

  const statusLabels: Record<string, string> = {
    pending: "Aguardando confirmacao",
    confirmed: "Confirmada",
    cancelled: "Cancelada",
    completed: "Concluida",
  }

  return (
    <div
      className="min-h-screen bg-gray-50"
      style={{ "--primary-color": tenant.primaryColor } as React.CSSProperties}
    >
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            {tenant.logo ? (
              <img src={tenant.logo} alt={tenant.name} className="h-8" />
            ) : (
              <span
                className="font-bold text-xl"
                style={{ color: tenant.primaryColor }}
              >
                {tenant.name}
              </span>
            )}
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">
              Reserva Realizada!
            </h1>
            <p className="text-gray-600">
              Sua solicitacao de reserva foi enviada com sucesso. Aguarde a
              confirmacao do proprietario.
            </p>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Detalhes da Reserva</CardTitle>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    statusColors[booking.status]
                  }`}
                >
                  {statusLabels[booking.status]}
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex gap-4">
                {property.images[0] ? (
                  <img
                    src={property.images[0].url}
                    alt={property.name}
                    className="w-24 h-24 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-lg bg-gray-200 flex items-center justify-center">
                    <Home className="h-8 w-8 text-gray-400" />
                  </div>
                )}
                <div>
                  <h3 className="font-semibold text-gray-900">{property.name}</h3>
                  <div className="flex items-center gap-1 text-gray-500 text-sm">
                    <MapPin className="h-4 w-4" />
                    <span>
                      {property.city}, {property.state}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Check-in</p>
                    <p className="font-medium">
                      {format(new Date(booking.checkIn), "dd/MM/yyyy", {
                        locale: ptBR,
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Check-out</p>
                    <p className="font-medium">
                      {format(new Date(booking.checkOut), "dd/MM/yyyy", {
                        locale: ptBR,
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Hospedes</p>
                    <p className="font-medium">{booking.guests}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total</p>
                  <p className="font-semibold text-lg">
                    {formatCurrency(booking.totalPrice)}
                  </p>
                </div>
              </div>

              {tenant.pixKey && (
                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-900 mb-2">
                    Dados para Pagamento (PIX)
                  </h4>
                  <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Chave PIX</p>
                      <p className="font-mono">{tenant.pixKey}</p>
                    </div>
                    <CopyButton text={tenant.pixKey} />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contato do Proprietario</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-gray-600 text-sm">
                Em caso de duvidas, entre em contato:
              </p>
              {tenant.ownerPhone && (
                <a
                  href={`tel:${tenant.ownerPhone}`}
                  className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
                >
                  <Phone className="h-4 w-4" />
                  <span>{tenant.ownerPhone}</span>
                </a>
              )}
              <a
                href={`mailto:${tenant.ownerEmail}`}
                className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
              >
                <Mail className="h-4 w-4" />
                <span>{tenant.ownerEmail}</span>
              </a>
            </CardContent>
          </Card>

          <div className="text-center">
            <Link to="/">
              <Button
                style={{ backgroundColor: tenant.primaryColor }}
                className="text-white"
              >
                Voltar para o inicio
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
