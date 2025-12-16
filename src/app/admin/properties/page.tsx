import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Eye, Home } from "lucide-react";
import { PropertyStatusToggle } from "@/components/admin/PropertyStatusToggle";

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export default async function AdminPropertiesPage() {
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

  const properties = await prisma.property.findMany({
    where: { tenantId: tenant.id },
    include: {
      images: {
        take: 1,
        orderBy: { order: "asc" },
      },
      _count: {
        select: {
          bookings: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Propriedades</h1>
          <p className="text-gray-500">Gerencie suas propriedades</p>
        </div>
        <Link href="/admin/properties/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nova Propriedade
          </Button>
        </Link>
      </div>

      {properties.length === 0 ? (
        <div className="rounded-lg border bg-white p-12 text-center shadow-sm">
          <Home className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">
            Nenhuma propriedade cadastrada
          </h3>
          <p className="mt-2 text-gray-500">
            Comece adicionando sua primeira propriedade.
          </p>
          <div className="mt-6">
            <Link href="/admin/properties/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nova Propriedade
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {properties.map((property) => (
            <div
              key={property.id}
              className="overflow-hidden rounded-lg border bg-white shadow-sm"
            >
              <div className="relative h-48">
                {property.images[0] ? (
                  <Image
                    src={property.images[0].url}
                    alt={property.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gray-100">
                    <Home className="h-12 w-12 text-gray-400" />
                  </div>
                )}
                <div className="absolute right-2 top-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      property.isPublished
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {property.isPublished ? "Publicada" : "Rascunho"}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-900">{property.name}</h3>
                <p className="text-sm text-gray-500">
                  {property.city}, {property.state}
                </p>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-emerald-600">
                    {formatCurrency(property.basePrice)}/noite
                  </span>
                  <span className="text-gray-500">
                    {property._count.bookings} reservas
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <Link href={`/admin/properties/${property.id}`}>
                    <Button variant="outline" size="sm">
                      <Pencil className="mr-1 h-3 w-3" />
                      Editar
                    </Button>
                  </Link>
                  <Link href={`/?property=${property.slug}`} target="_blank">
                    <Button variant="ghost" size="sm">
                      <Eye className="mr-1 h-3 w-3" />
                      Ver
                    </Button>
                  </Link>
                  <PropertyStatusToggle
                    propertyId={property.id}
                    isPublished={property.isPublished}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
