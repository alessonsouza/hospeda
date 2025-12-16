import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import { z } from "zod";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET - List all blocked dates for a property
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

    const blockedDates = await prisma.blockedDate.findMany({
      where: { propertyId: id },
      orderBy: { startDate: "asc" },
    });

    return NextResponse.json(blockedDates);
  } catch (error) {
    console.error("Error fetching blocked dates:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

const createBlockedDateSchema = z.object({
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  reason: z.string().optional(),
});

// POST - Create a new blocked date range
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
    const validation = createBlockedDateSchema.safeParse(body);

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
        { error: "Start date must be before end date" },
        { status: 400 }
      );
    }

    // Check for overlapping blocked dates
    const overlapping = await prisma.blockedDate.findFirst({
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
        { error: "Date range overlaps with existing blocked dates" },
        { status: 400 }
      );
    }

    // Check for existing bookings in this range
    const existingBooking = await prisma.booking.findFirst({
      where: {
        propertyId: id,
        status: { in: ["pending", "confirmed"] },
        OR: [
          {
            checkIn: { lte: endDate },
            checkOut: { gte: startDate },
          },
        ],
      },
    });

    if (existingBooking) {
      return NextResponse.json(
        { error: "Cannot block dates with existing bookings" },
        { status: 400 }
      );
    }

    const blockedDate = await prisma.blockedDate.create({
      data: {
        propertyId: id,
        startDate,
        endDate,
        reason: validation.data.reason,
      },
    });

    return NextResponse.json(blockedDate, { status: 201 });
  } catch (error) {
    console.error("Error creating blocked date:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
