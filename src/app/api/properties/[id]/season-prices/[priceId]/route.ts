import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import { z } from "zod";

interface RouteContext {
  params: Promise<{ id: string; priceId: string }>;
}

const updateSeasonPriceSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres").optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  price: z.number().min(1, "Preco deve ser maior que 0").optional(),
  minNights: z.number().min(1).nullish(),
});

// PATCH - Update a seasonal price
export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id, priceId } = await context.params;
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

    // Verify season price exists and belongs to property
    const existingPrice = await prisma.seasonPrice.findFirst({
      where: { id: priceId, propertyId: id },
    });

    if (!existingPrice) {
      return NextResponse.json(
        { error: "Seasonal price not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const validation = updateSeasonPriceSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", details: validation.error.issues },
        { status: 400 }
      );
    }

    const updateData: {
      name?: string;
      startDate?: Date;
      endDate?: Date;
      price?: number;
      minNights?: number | null;
    } = {};

    if (validation.data.name) updateData.name = validation.data.name;
    if (validation.data.startDate) updateData.startDate = new Date(validation.data.startDate);
    if (validation.data.endDate) updateData.endDate = new Date(validation.data.endDate);
    if (validation.data.price) updateData.price = validation.data.price;
    if (validation.data.minNights !== undefined) updateData.minNights = validation.data.minNights;

    // Validate date range if dates are being updated
    const startDate = updateData.startDate || existingPrice.startDate;
    const endDate = updateData.endDate || existingPrice.endDate;

    if (startDate >= endDate) {
      return NextResponse.json(
        { error: "Data inicial deve ser anterior a data final" },
        { status: 400 }
      );
    }

    // Check for overlapping season prices (excluding current one)
    const overlapping = await prisma.seasonPrice.findFirst({
      where: {
        propertyId: id,
        id: { not: priceId },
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

    const updatedPrice = await prisma.seasonPrice.update({
      where: { id: priceId },
      data: updateData,
    });

    return NextResponse.json(updatedPrice);
  } catch (error) {
    console.error("Error updating seasonal price:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE - Remove a seasonal price
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id, priceId } = await context.params;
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

    // Verify season price exists and belongs to property
    const seasonPrice = await prisma.seasonPrice.findFirst({
      where: { id: priceId, propertyId: id },
    });

    if (!seasonPrice) {
      return NextResponse.json(
        { error: "Seasonal price not found" },
        { status: 404 }
      );
    }

    await prisma.seasonPrice.delete({
      where: { id: priceId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting seasonal price:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
