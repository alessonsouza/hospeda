import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import { z } from "zod";

const updateAmenitiesSchema = z.object({
  amenityIds: z.array(z.string()),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const headersList = await headers();
    const tenantSlug = headersList.get(TENANT_SLUG_HEADER);

    if (!tenantSlug) {
      return NextResponse.json(
        { error: "Tenant not found" },
        { status: 400 }
      );
    }

    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
    });

    if (!tenant) {
      return NextResponse.json(
        { error: "Tenant not found" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validation = updateAmenitiesSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", details: validation.error.issues },
        { status: 400 }
      );
    }

    const { amenityIds } = validation.data;

    // Verificar se a propriedade existe e pertence ao tenant
    const property = await prisma.property.findFirst({
      where: {
        id,
        tenantId: tenant.id,
      },
    });

    if (!property) {
      return NextResponse.json(
        { error: "Property not found" },
        { status: 404 }
      );
    }

    // Verificar se todas as amenities pertencem ao tenant
    const validAmenities = await prisma.amenity.findMany({
      where: {
        id: { in: amenityIds },
        tenantId: tenant.id,
      },
    });

    if (validAmenities.length !== amenityIds.length) {
      return NextResponse.json(
        { error: "Some amenities are invalid" },
        { status: 400 }
      );
    }

    // Atualizar amenities da propriedade usando transação
    await prisma.$transaction([
      // Deletar todas as associações existentes
      prisma.propertyAmenity.deleteMany({
        where: { propertyId: id },
      }),
      // Criar novas associações
      prisma.propertyAmenity.createMany({
        data: amenityIds.map((amenityId) => ({
          propertyId: id,
          amenityId,
        })),
      }),
    ]);

    // Buscar propriedade atualizada com amenities
    const updatedProperty = await prisma.property.findUnique({
      where: { id },
      include: {
        amenities: {
          include: {
            amenity: true,
          },
        },
      },
    });

    return NextResponse.json(updatedProperty);
  } catch (error) {
    console.error("Error updating property amenities:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
