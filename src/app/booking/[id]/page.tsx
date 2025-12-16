import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import { getBookingById } from "@/lib/services/booking.service";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle,
  Clock,
  Calendar,
  Users,
  MapPin,
  Phone,
  Mail,
  Home,
} from "lucide-react";
import { CopyButton } from "@/components/booking/CopyButton";

interface PageProps {
  params: Promise<{ id: string }>;
}

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

const statusConfig = {
  pending: {
    icon: Clock,
    label: "Aguardando confirmacao",
    color: "text-yellow-600",
    bgColor: "bg-yellow-50",
  },
  confirmed: {
    icon: CheckCircle,
    label: "Confirmada",
    color: "text-green-600",
    bgColor: "bg-green-50",
  },
  cancelled: {
    icon: Clock,
    label: "Cancelada",
    color: "text-red-600",
    bgColor: "bg-red-50",
  },
};

export default async function BookingConfirmationPage({ params }: PageProps) {
  const { id } = await params;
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

  const booking = await getBookingById(id, tenant.id);

  if (!booking) {
    notFound();
  }

  const status =
    statusConfig[booking.status as keyof typeof statusConfig] ||
    statusConfig.pending;
  const StatusIcon = status.icon;
  const coverImage = booking.property.images[0];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/"
            className="text-xl font-bold"
            style={{ color: tenant.primaryColor }}
          >
            {tenant.name}
          </Link>
        </div>
      </header>

      <main className="py-12">
        <div className="container mx-auto px-4 max-w-3xl">
          {/* Status */}
          <div
            className={`rounded-lg p-6 mb-8 ${status.bgColor} flex items-center gap-4`}
          >
            <StatusIcon className={`h-12 w-12 ${status.color}`} />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Reserva #{booking.id.slice(-6).toUpperCase()}
              </h1>
              <p className={`font-medium ${status.color}`}>{status.label}</p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Propriedade */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex gap-4">
                {coverImage && (
                  <div className="relative w-32 h-32 rounded-lg overflow-hidden flex-shrink-0">
                    <Image
                      src={coverImage.url}
                      alt={booking.property.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {booking.property.name}
                  </h2>
                  <p className="text-gray-500 flex items-center gap-1 mt-1">
                    <MapPin className="h-4 w-4" />
                    {booking.property.city}, {booking.property.state}
                  </p>
                </div>
              </div>
            </div>

            {/* Detalhes da reserva */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Detalhes da reserva
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Check-in</p>
                    <p className="font-medium">
                      {format(booking.checkIn, "EEEE, dd 'de' MMMM 'de' yyyy", {
                        locale: ptBR,
                      })}
                    </p>
                    <p className="text-sm text-gray-500">
                      A partir das {booking.property.checkInTime}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Check-out</p>
                    <p className="font-medium">
                      {format(
                        booking.checkOut,
                        "EEEE, dd 'de' MMMM 'de' yyyy",
                        { locale: ptBR }
                      )}
                    </p>
                    <p className="text-sm text-gray-500">
                      Ate as {booking.property.checkOutTime}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Hospedes</p>
                    <p className="font-medium">
                      {booking.guests}{" "}
                      {booking.guests === 1 ? "hospede" : "hospedes"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Home className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Noites</p>
                    <p className="font-medium">{booking.nights} noites</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Hospede */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Dados do hospede
              </h3>
              <div className="space-y-2">
                <p>
                  <span className="text-gray-500">Nome:</span>{" "}
                  {booking.guestName}
                </p>
                <p>
                  <span className="text-gray-500">Email:</span>{" "}
                  {booking.guestEmail}
                </p>
                <p>
                  <span className="text-gray-500">Telefone:</span>{" "}
                  {booking.guestPhone}
                </p>
                {booking.guestDocument && (
                  <p>
                    <span className="text-gray-500">CPF:</span>{" "}
                    {booking.guestDocument}
                  </p>
                )}
              </div>
            </div>

            {/* Pagamento */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Pagamento
              </h3>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {formatCurrency(booking.nightlyRate)} x {booking.nights}{" "}
                    noites
                  </span>
                  <span>{formatCurrency(booking.subtotal)}</span>
                </div>
                {booking.cleaningFee > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Taxa de limpeza</span>
                    <span>{formatCurrency(booking.cleaningFee)}</span>
                  </div>
                )}
                {booking.extraGuestFee > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Hospedes extras</span>
                    <span>{formatCurrency(booking.extraGuestFee)}</span>
                  </div>
                )}
                <div className="flex justify-between font-semibold pt-3 border-t">
                  <span>Total</span>
                  <span>{formatCurrency(booking.total)}</span>
                </div>
              </div>

              {booking.status === "pending" && booking.tenant.pixKey && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">
                    Pague via PIX
                  </h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Faca o pagamento via PIX para a chave abaixo e envie o
                    comprovante por WhatsApp.
                  </p>
                  <div className="flex items-center gap-2 bg-white p-3 rounded border">
                    <code className="flex-1 text-sm break-all">
                      {booking.tenant.pixKey}
                    </code>
                    <CopyButton text={booking.tenant.pixKey || ""} />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Tipo: {booking.tenant.pixKeyType}
                  </p>
                </div>
              )}

              {booking.status === "confirmed" && (
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-green-700 font-medium">
                    Pagamento confirmado!
                  </p>
                </div>
              )}
            </div>

            {/* Contato */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Contato do proprietario
              </h3>
              <div className="flex flex-wrap gap-4">
                {booking.tenant.ownerPhone && (
                  <a
                    href={`https://wa.me/55${booking.tenant.ownerPhone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    <Phone className="h-4 w-4" />
                    WhatsApp
                  </a>
                )}
                <a
                  href={`mailto:${booking.tenant.ownerEmail}`}
                  className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  <Mail className="h-4 w-4" />
                  Email
                </a>
              </div>
            </div>

            {/* Voltar */}
            <div className="text-center">
              <Link
                href="/"
                className="text-emerald-600 hover:text-emerald-700 font-medium"
              >
                Voltar para a pagina inicial
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
