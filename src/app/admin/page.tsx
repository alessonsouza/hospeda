import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import { StatsCard } from "@/components/admin/StatsCard";
import {
  CalendarDays,
  DollarSign,
  Clock,
  CheckCircle,
  Users,
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import Link from "next/link";

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export default async function AdminDashboardPage() {
  const headersList = await headers();
  const tenantSlug = headersList.get(TENANT_SLUG_HEADER);

  if (!tenantSlug) {
    redirect("/");
  }

  const tenant = await prisma.tenant.findUnique({
    where: { slug: tenantSlug },
  });

  if (!tenant) {
    redirect("/");
  }

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  // Buscar estatísticas
  const [
    totalBookings,
    pendingBookings,
    confirmedBookings,
    monthlyRevenue,
    upcomingCheckIns,
    recentBookings,
  ] = await Promise.all([
    // Total de reservas
    prisma.booking.count({
      where: { tenantId: tenant.id },
    }),

    // Reservas pendentes
    prisma.booking.count({
      where: { tenantId: tenant.id, status: "pending" },
    }),

    // Reservas confirmadas
    prisma.booking.count({
      where: { tenantId: tenant.id, status: "confirmed" },
    }),

    // Receita do mês (reservas confirmadas)
    prisma.booking.aggregate({
      where: {
        tenantId: tenant.id,
        status: "confirmed",
        createdAt: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
      _sum: {
        total: true,
      },
    }),

    // Próximos check-ins (próximos 7 dias)
    prisma.booking.findMany({
      where: {
        tenantId: tenant.id,
        status: "confirmed",
        checkIn: {
          gte: now,
          lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        },
      },
      include: {
        property: true,
      },
      orderBy: {
        checkIn: "asc",
      },
      take: 5,
    }),

    // Últimas reservas
    prisma.booking.findMany({
      where: { tenantId: tenant.id },
      include: {
        property: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 10,
    }),
  ]);

  const revenue = monthlyRevenue._sum.total || 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500">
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
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Proximos Check-ins
            </h2>
            <Link
              href="/admin/bookings"
              className="text-sm text-emerald-600 hover:text-emerald-700"
            >
              Ver todas
            </Link>
          </div>

          {upcomingCheckIns.length === 0 ? (
            <p className="text-gray-500 text-sm">
              Nenhum check-in nos proximos 7 dias
            </p>
          ) : (
            <div className="space-y-4">
              {upcomingCheckIns.map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
                      <Users className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {booking.guestName}
                      </p>
                      <p className="text-sm text-gray-500">
                        {booking.property.name}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {format(booking.checkIn, "dd/MM")}
                    </p>
                    <p className="text-xs text-gray-500">
                      {booking.guests} hospedes
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Últimas Reservas */}
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Ultimas Reservas
            </h2>
            <Link
              href="/admin/bookings"
              className="text-sm text-emerald-600 hover:text-emerald-700"
            >
              Ver todas
            </Link>
          </div>

          {recentBookings.length === 0 ? (
            <p className="text-gray-500 text-sm">Nenhuma reserva ainda</p>
          ) : (
            <div className="overflow-hidden">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b text-left text-xs font-medium text-gray-500 uppercase">
                    <th className="pb-2">Hospede</th>
                    <th className="pb-2">Datas</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {recentBookings.map((booking) => (
                    <tr key={booking.id} className="text-sm">
                      <td className="py-3">
                        <p className="font-medium text-gray-900 truncate max-w-[120px]">
                          {booking.guestName}
                        </p>
                      </td>
                      <td className="py-3 text-gray-500">
                        {format(booking.checkIn, "dd/MM")} -{" "}
                        {format(booking.checkOut, "dd/MM")}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                            booking.status === "confirmed"
                              ? "bg-green-100 text-green-700"
                              : booking.status === "pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {booking.status === "confirmed"
                            ? "Confirmada"
                            : booking.status === "pending"
                            ? "Pendente"
                            : "Cancelada"}
                        </span>
                      </td>
                      <td className="py-3 text-right font-medium">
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
  );
}
