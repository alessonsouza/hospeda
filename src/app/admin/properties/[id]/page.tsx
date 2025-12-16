import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PropertyInfoForm } from "@/components/admin/PropertyInfoForm";
import { PropertyPricingForm } from "@/components/admin/PropertyPricingForm";
import { PropertyAmenitiesForm } from "@/components/admin/PropertyAmenitiesForm";
import { PropertyImagesForm } from "@/components/admin/PropertyImagesForm";
import { BlockedDatesManager } from "@/components/admin/BlockedDatesManager";
import { SeasonalPricesManager } from "@/components/admin/SeasonalPricesManager";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PropertyEditPage({ params }: PageProps) {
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
    redirect("/");
  }

  const property = await prisma.property.findFirst({
    where: {
      id,
      tenantId: tenant.id,
    },
    include: {
      images: {
        orderBy: { order: "asc" },
      },
      amenities: {
        include: {
          amenity: true,
        },
      },
      blockedDates: {
        orderBy: { startDate: "asc" },
      },
      seasonPrices: {
        orderBy: { startDate: "asc" },
      },
    },
  });

  if (!property) {
    notFound();
  }

  const allAmenities = await prisma.amenity.findMany({
    where: { tenantId: tenant.id },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/properties">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{property.name}</h1>
          <p className="text-gray-500">Editar propriedade</p>
        </div>
      </div>

      <Tabs defaultValue="info" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="info">Informacoes</TabsTrigger>
          <TabsTrigger value="images">Imagens</TabsTrigger>
          <TabsTrigger value="pricing">Precos</TabsTrigger>
          <TabsTrigger value="amenities">Comodidades</TabsTrigger>
          <TabsTrigger value="blocked">Bloqueios</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="mt-6">
          <PropertyInfoForm property={property} />
        </TabsContent>

        <TabsContent value="images" className="mt-6">
          <PropertyImagesForm property={property} />
        </TabsContent>

        <TabsContent value="pricing" className="mt-6 space-y-8">
          <PropertyPricingForm property={property} />
          <SeasonalPricesManager
            propertyId={property.id}
            seasonPrices={property.seasonPrices}
            basePrice={property.basePrice}
          />
        </TabsContent>

        <TabsContent value="amenities" className="mt-6">
          <PropertyAmenitiesForm
            property={property}
            allAmenities={allAmenities}
          />
        </TabsContent>

        <TabsContent value="blocked" className="mt-6">
          <BlockedDatesManager
            propertyId={property.id}
            blockedDates={property.blockedDates}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
