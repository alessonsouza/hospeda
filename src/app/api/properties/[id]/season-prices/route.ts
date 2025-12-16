import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import { z } from "zod";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET - List all seasonal prices for a property
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const headersList = await headers();
    const tenantSlug = headersList.get(TENANT_SLUG_HEADER);

    if (!tenantSlug) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 400 });
    }

    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
    });

    if (!tenant) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 400 });
    }

    // Verify property belongs to tenant
    const property = await prisma.property.findFirst({
      where: { id, tenantId: tenant.id },
    });

    if (!property) {
      return NextResponse.json(
        { error: "Property not found" },
        { status: 404 }
      );
    }

    const seasonPrices = await prisma.seasonPrice.findMany({
      where: { propertyId: id },
      orderBy: { startDate: "asc" },
    });

    return NextResponse.json(seasonPrices);
  } catch (error) {
    console.error("Error fetching seasonal prices:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

const createSeasonPriceSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  price: z.number().min(1, "Preco deve ser maior que 0"),
  minNights: z.number().min(1).nullish(),
});

// POST - Create a new seasonal price
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const headersList = await headers();
    const tenantSlug = headersList.get(TENANT_SLUG_HEADER);

    if (!tenantSlug) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 400 });
    }

    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
    });

    if (!tenant) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 400 });
    }

    // Verify property belongs to tenant
    const property = await prisma.property.findFirst({
      where: { id, tenantId: tenant.id },
    });

    if (!property) {
      return NextResponse.json(
        { error: "Property not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const validation = createSeasonPriceSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", details: validation.error.issues },
        { status: 400 }
      );
    }

    const startDate = new Date(validation.data.startDate);
    const endDate = new Date(validation.data.endDate);

    // Validate date range
    if (startDate >= endDate) {
      return NextResponse.json(
        { error: "Data inicial deve ser anterior a data final" },
        { status: 400 }
      );
    }

    // Check for overlapping season prices
    const overlapping = await prisma.seasonPrice.findFirst({
      where: {
        propertyId: id,
        OR: [
          {
            startDate: { lte: endDate },
            endDate: { gte: startDate },
          },
        ],
      },
    });

    if (overlapping) {
      return NextResponse.json(
        { error: "Periodo conflita com outro preco sazonal existente" },
        { status: 400 }
      );
    }

    const seasonPrice = await prisma.seasonPrice.create({
      data: {
        propertyId: id,
        name: validation.data.name,
        startDate,
        endDate,
        price: validation.data.price,
        minNights: validation.data.minNights ?? null,
      },
    });

    return NextResponse.json(seasonPrice, { status: 201 });
  } catch (error) {
    console.error("Error creating seasonal price:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
