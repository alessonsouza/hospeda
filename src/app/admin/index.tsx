import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { db, booking, property } from "@/db"
import { eq, and, gte, lte, desc, sql } from "drizzle-orm"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { StatsCard } from "@/components/admin/StatsCard"
import {
  CalendarDays,
  DollarSign,
  Clock,
  CheckCircle,
  Users,
} from "lucide-react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100)
}

const getDashboardData = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    const tenant = await resolveTenantOrFallback(request)

    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

    const [
      totalBookingsResult,
      pendingBookingsResult,
      confirmedBookingsResult,
      monthlyRevenueResult,
      upcomingCheckIns,
      recentBookings,
    ] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` })
        .from(booking)
        .where(eq(booking.tenantId, tenant.id)),
      db.select({ count: sql<number>`count(*)::int` })
        .from(booking)
        .where(and(eq(booking.tenantId, tenant.id), eq(booking.status, "pending"))),
      db.select({ count: sql<number>`count(*)::int` })
        .from(booking)
        .where(and(eq(booking.tenantId, tenant.id), eq(booking.status, "confirmed"))),
      db.select({ sum: sql<number>`coalesce(sum(${booking.total}), 0)::int` })
        .from(booking)
        .where(and(
          eq(booking.tenantId, tenant.id),
          eq(booking.status, "confirmed"),
          gte(booking.createdAt, startOfMonth.toISOString()),
          lte(booking.createdAt, endOfMonth.toISOString())
        )),
      db.query.booking.findMany({
        where: and(
          eq(booking.tenantId, tenant.id),
          eq(booking.status, "confirmed"),
          gte(booking.checkIn, now.toISOString()),
          lte(booking.checkIn, nextWeek.toISOString())
        ),
        with: {
          property: true,
        },
        orderBy: booking.checkIn,
        limit: 5,
      }),
      db.query.booking.findMany({
        where: eq(booking.tenantId, tenant.id),
        with: {
          property: true,
        },
        orderBy: desc(booking.createdAt),
        limit: 10,
      }),
    ])

    return {
      totalBookings: totalBookingsResult[0]?.count ?? 0,
      pendingBookings: pendingBookingsResult[0]?.count ?? 0,
      confirmedBookings: confirmedBookingsResult[0]?.count ?? 0,
      revenue: monthlyRevenueResult[0]?.sum ?? 0,
      upcomingCheckIns: upcomingCheckIns.map((b) => ({
        id: b.id,
        guestName: b.guestName,
        propertyName: b.property.name,
        checkIn: b.checkIn,
        guests: b.guests,
      })),
      recentBookings: recentBookings.map((b) => ({
        id: b.id,
        guestName: b.guestName,
        checkIn: b.checkIn,
        checkOut: b.checkOut,
        status: b.status,
        total: b.total,
      })),
      currentMonth: now.toISOString(),
    }
  }
)

export const Route = createFileRoute("/admin/")({
  loader: async () => {
    return getDashboardData()
  },
  component: AdminDashboard,
})

function AdminDashboard() {
  const {
    totalBookings,
    pendingBookings,
    confirmedBookings,
    revenue,
    upcomingCheckIns,
    recentBookings,
    currentMonth,
  } = Route.useLoaderData()

  const now = new Date(currentMonth)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-white/60">
          Visao geral das suas reservas e propriedades
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total de Reservas"
          value={totalBookings}
          icon={CalendarDays}
          description="todas as reservas"
        />
        <StatsCard
          title="Reservas Pendentes"
          value={pendingBookings}
          icon={Clock}
          description="aguardando confirmacao"
          className={pendingBookings > 0 ? "border-yellow-200 bg-yellow-50" : ""}
        />
        <StatsCard
          title="Reservas Confirmadas"
          value={confirmedBookings}
          icon={CheckCircle}
          description="pagamento recebido"
        />
        <StatsCard
          title="Receita do Mes"
          value={formatCurrency(revenue)}
          icon={DollarSign}
          description={format(now, "MMMM yyyy", { locale: ptBR })}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Próximos Check-ins */}
        <div className="rounded-2xl bg-white/10 backdrop-blur-lg border border-white/15 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              Proximos Check-ins
            </h2>
            <Link
              to="/admin/bookings"
              className="text-sm text-emerald-400 hover:text-emerald-300"
            >
              Ver todas
            </Link>
          </div>

          {upcomingCheckIns.length === 0 ? (
            <p className="text-white/50 text-sm">
              Nenhum check-in nos proximos 7 dias
            </p>
          ) : (
            <div className="space-y-4">
              {upcomingCheckIns.map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 backdrop-blur-sm">
                      <Users className="h-5 w-5 text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-medium text-white">
                        {booking.guestName}
                      </p>
                      <p className="text-sm text-white/60">
                        {booking.propertyName}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-white">
                      {format(new Date(booking.checkIn), "dd/MM")}
                    </p>
                    <p className="text-xs text-white/50">
                      {booking.guests} hospedes
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Últimas Reservas */}
        <div className="rounded-2xl bg-white/10 backdrop-blur-lg border border-white/15 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              Ultimas Reservas
            </h2>
            <Link
              to="/admin/bookings"
              className="text-sm text-emerald-400 hover:text-emerald-300"
            >
              Ver todas
            </Link>
          </div>

          {recentBookings.length === 0 ? (
            <p className="text-white/50 text-sm">Nenhuma reserva ainda</p>
          ) : (
            <div className="overflow-hidden">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-white/10 text-left text-xs font-medium text-white/60 uppercase">
                    <th className="pb-2">Hospede</th>
                    <th className="pb-2">Datas</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {recentBookings.map((booking) => (
                    <tr key={booking.id} className="text-sm">
                      <td className="py-3">
                        <p className="font-medium text-white truncate max-w-[120px]">
                          {booking.guestName}
                        </p>
                      </td>
                      <td className="py-3 text-white/60">
                        {format(new Date(booking.checkIn), "dd/MM")} -{" "}
                        {format(new Date(booking.checkOut), "dd/MM")}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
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
                      <td className="py-3 text-right font-medium text-white">
                        {formatCurrency(booking.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
