import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import { BookingCalendar } from "@/components/admin/BookingCalendar";

interface PageProps {
  searchParams: Promise<{ month?: string; year?: string; propertyId?: string }>;
}

export default async function CalendarPage({ searchParams }: PageProps) {
  const { month, year, propertyId } = await searchParams;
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

  // Obter todas as propriedades do tenant
  const properties = await prisma.property.findMany({
    where: { tenantId: tenant.id },
    orderBy: { name: "asc" },
  });

  // Determinar o mes/ano atual ou selecionado
  const now = new Date();
  const selectedMonth = month ? parseInt(month) : now.getMonth();
  const selectedYear = year ? parseInt(year) : now.getFullYear();

  // Calcular inicio e fim do mes
  const startDate = new Date(selectedYear, selectedMonth, 1);
  const endDate = new Date(selectedYear, selectedMonth + 1, 0);

  // Buscar reservas do periodo
  const whereClause: {
    tenantId: string;
    OR: Array<{
      checkIn?: { lte: Date };
      checkOut?: { gte: Date };
    }>;
    propertyId?: string;
  } = {
    tenantId: tenant.id,
    OR: [
      {
        checkIn: { lte: endDate },
        checkOut: { gte: startDate },
      },
    ],
  };

  if (propertyId) {
    whereClause.propertyId = propertyId;
  }

  const bookings = await prisma.booking.findMany({
    where: whereClause,
    include: {
      property: true,
    },
    orderBy: {
      checkIn: "asc",
    },
  });

  // Buscar bloqueios do periodo
  const blockedDates = await prisma.blockedDate.findMany({
    where: {
      property: {
        tenantId: tenant.id,
      },
      OR: [
        {
          startDate: { lte: endDate },
          endDate: { gte: startDate },
        },
      ],
      ...(propertyId && { propertyId }),
    },
    include: {
      property: true,
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Calendario de Reservas
        </h1>
        <p className="text-gray-500">
          Visualize e gerencie suas reservas e bloqueios
        </p>
      </div>

      <BookingCalendar
        properties={properties}
        bookings={bookings}
        blockedDates={blockedDates}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
        selectedPropertyId={propertyId || null}
      />
    </div>
  );
}
