import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import { calculatePrice, validateBookingRules } from "@/lib/services/pricing.service";
import { checkDateRangeAvailable } from "@/lib/services/availability.service";
import { BookingCheckoutForm } from "@/components/booking/BookingCheckoutForm";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, MapPin, Calendar, Users } from "lucide-react";

interface PageProps {
  searchParams: Promise<{
    propertyId?: string;
    checkIn?: string;
    checkOut?: string;
    guests?: string;
  }>;
}

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export default async function BookingNewPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const headersList = await headers();
  const tenantSlug = headersList.get(TENANT_SLUG_HEADER);

  if (!tenantSlug) {
    redirect("/");
  }

  const tenant = await prisma.tenant.findUnique({
    where: { slug: tenantSlug },
  });

  if (!tenant) {
    notFound();
  }

  // Validar parâmetros
  if (!params.propertyId || !params.checkIn || !params.checkOut || !params.guests) {
    redirect("/");
  }

  const checkIn = new Date(params.checkIn);
  const checkOut = new Date(params.checkOut);
  const guests = parseInt(params.guests, 10);

  // Buscar propriedade
  const property = await prisma.property.findFirst({
    where: {
      id: params.propertyId,
      tenantId: tenant.id,
      isActive: true,
      isPublished: true,
    },
    include: {
      images: {
        where: { isCover: true },
        take: 1,
      },
    },
  });

  if (!property) {
    notFound();
  }

  // Validar regras
  const rulesValidation = await validateBookingRules(
    property.id,
    checkIn,
    checkOut,
    guests
  );

  if (!rulesValidation.valid) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="bg-white rounded-lg p-8 shadow-sm text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Reserva Invalida
            </h1>
            <ul className="text-red-600 mb-6">
              {rulesValidation.errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar e escolher outras datas
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Verificar disponibilidade
  const availability = await checkDateRangeAvailable(property.id, checkIn, checkOut);

  if (!availability.available) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="bg-white rounded-lg p-8 shadow-sm text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Datas Indisponiveis
            </h1>
            <p className="text-gray-600 mb-6">
              As datas selecionadas nao estao mais disponiveis.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar e escolher outras datas
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Calcular preço
  const pricing = await calculatePrice(property.id, checkIn, checkOut, guests);

  if (!pricing) {
    notFound();
  }

  const coverImage = property.images[0];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span
              className="text-xl font-bold"
              style={{ color: tenant.primaryColor }}
            >
              {tenant.name}
            </span>
          </Link>
        </div>
      </header>

      <main className="py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-8">
            Confirmar Reserva
          </h1>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Formulário */}
            <div className="order-2 lg:order-1">
              <BookingCheckoutForm
                propertyId={property.id}
                checkIn={checkIn}
                checkOut={checkOut}
                guests={guests}
                total={pricing.total}
                tenantSlug={tenantSlug}
                primaryColor={tenant.primaryColor}
              />
            </div>

            {/* Resumo */}
            <div className="order-1 lg:order-2">
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
                {/* Propriedade */}
                <div className="flex gap-4 pb-6 border-b">
                  {coverImage && (
                    <div className="relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={coverImage.url}
                        alt={property.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div>
                    <h2 className="font-semibold text-gray-900">
                      {property.name}
                    </h2>
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3" />
                      {property.city}, {property.state}
                    </p>
                  </div>
                </div>

                {/* Datas e hospedes */}
                <div className="py-6 border-b space-y-4">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Datas</p>
                      <p className="font-medium">
                        {format(checkIn, "dd MMM", { locale: ptBR })} -{" "}
                        {format(checkOut, "dd MMM yyyy", { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Hospedes</p>
                      <p className="font-medium">
                        {guests} {guests === 1 ? "hospede" : "hospedes"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Detalhes do preço */}
                <div className="py-6 space-y-3">
                  <h3 className="font-semibold text-gray-900 mb-4">
                    Detalhes do preco
                  </h3>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {formatCurrency(pricing.averageNightlyRate)} x{" "}
                      {pricing.nights} noites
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
                      <span className="text-gray-600">
                        Hospedes extras ({pricing.extraGuests})
                      </span>
                      <span>{formatCurrency(pricing.extraGuestFee)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold pt-4 border-t">
                    <span>Total</span>
                    <span>{formatCurrency(pricing.total)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
