import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { db, booking, property } from "@/db"
import { eq, and, desc } from "drizzle-orm"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { BookingFilters } from "@/components/admin/BookingFilters"
import { BookingActions } from "@/components/admin/BookingActions"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Eye } from "lucide-react"
import { Button } from "@/components/ui/button"

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100)
}

const getBookingsData = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    const tenant = await resolveTenantOrFallback(request)

    const url = new URL(request.url)
    const status = url.searchParams.get("status")

    const conditions = [eq(booking.tenantId, tenant.id)]

    if (status && status !== "all") {
      conditions.push(eq(booking.status, status))
    }

    const bookings = await db.query.booking.findMany({
      where: and(...conditions),
      with: {
        property: true,
      },
      orderBy: desc(booking.createdAt),
    })

    return {
      bookings: bookings.map((b) => ({
        id: b.id,
        guestName: b.guestName,
        guestEmail: b.guestEmail,
        propertyName: b.property.name,
        checkIn: b.checkIn,
        checkOut: b.checkOut,
        total: b.total,
        status: b.status,
      })),
    }
  }
)

export const Route = createFileRoute("/admin/bookings/")({
  validateSearch: (search: Record<string, unknown>) => ({
    status: (search.status as string) || undefined,
  }),
  loader: async () => {
    return getBookingsData()
  },
  component: AdminBookingsPage,
})

function AdminBookingsPage() {
  const { bookings } = Route.useLoaderData()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Reservas</h1>
          <p className="text-white/60">Gerencie todas as suas reservas</p>
        </div>
      </div>

      <div className="rounded-2xl bg-white/10 backdrop-blur-lg border border-white/15 overflow-hidden">
        <div className="border-b border-white/10 p-4">
          <BookingFilters />
        </div>

        {bookings.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-white/50">Nenhuma reserva encontrada</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-white/60">
                    Codigo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-white/60">
                    Hospede
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-white/60">
                    Propriedade
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-white/60">
                    Check-in
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-white/60">
                    Check-out
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-white/60">
                    Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-white/60">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-white/60">
                    Acoes
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-white/5 transition-colors">
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className="font-mono text-sm text-white">
                        #{booking.id.slice(-6).toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-white">
                          {booking.guestName}
                        </p>
                        <p className="text-sm text-white/50">
                          {booking.guestEmail}
                        </p>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-white/80">
                      {booking.propertyName}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-white/80">
                      {format(new Date(booking.checkIn), "dd/MM/yyyy", { locale: ptBR })}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-white/80">
                      {format(new Date(booking.checkOut), "dd/MM/yyyy", { locale: ptBR })}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-white">
                      {formatCurrency(booking.total)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          booking.status === "confirmed"
                            ? "bg-green-500/20 text-green-400"
                            : booking.status === "pending"
                            ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {booking.status === "confirmed"
                          ? "Confirmada"
                          : booking.status === "pending"
                          ? "Pendente"
                          : "Cancelada"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link to={`/booking/${booking.id}`} target="_blank">
                          <Button variant="glass" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        <BookingActions
                          bookingId={booking.id}
                          currentStatus={booking.status}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
