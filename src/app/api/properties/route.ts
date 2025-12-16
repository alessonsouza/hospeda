import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import { z } from "zod";

const createPropertySchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().min(10),
  shortDescription: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  maxGuests: z.number().min(1),
  bedrooms: z.number().min(0),
  beds: z.number().min(0),
  bathrooms: z.number().min(0),
  basePrice: z.number().min(0),
});

export async function GET(request: NextRequest) {
  try {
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

    const properties = await prisma.property.findMany({
      where: { tenantId: tenant.id },
      include: {
        images: {
          take: 1,
          orderBy: { order: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(properties);
  } catch (error) {
    console.error("Error fetching properties:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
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
    const validation = createPropertySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", details: validation.error.issues },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Verificar se o slug já existe para este tenant
    const existingProperty = await prisma.property.findFirst({
      where: {
        tenantId: tenant.id,
        slug: data.slug,
      },
    });

    if (existingProperty) {
      return NextResponse.json(
        { error: "Uma propriedade com este slug ja existe" },
        { status: 400 }
      );
    }

    // Criar propriedade com valores padrão
    const property = await prisma.property.create({
      data: {
        tenantId: tenant.id,
        name: data.name,
        slug: data.slug,
        description: data.description,
        shortDescription: data.shortDescription || null,
        city: data.city,
        state: data.state,
        maxGuests: data.maxGuests,
        bedrooms: data.bedrooms,
        beds: data.beds,
        bathrooms: data.bathrooms,
        basePrice: data.basePrice,
        // Valores padrão
        address: "",
        cleaningFee: 0,
        extraGuestFee: 0,
        minGuestsForFee: data.maxGuests,
        minNights: 1,
        maxNights: 30,
        checkInTime: "14:00",
        checkOutTime: "11:00",
        isPublished: false,
      },
    });

    return NextResponse.json(property, { status: 201 });
  } catch (error) {
    console.error("Error creating property:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
