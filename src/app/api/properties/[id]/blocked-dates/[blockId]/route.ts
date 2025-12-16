import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";

interface RouteContext {
  params: Promise<{ id: string; blockId: string }>;
}

// DELETE - Remove a blocked date
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id, blockId } = await context.params;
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

    // Verify blocked date exists and belongs to property
    const blockedDate = await prisma.blockedDate.findFirst({
      where: { id: blockId, propertyId: id },
    });

    if (!blockedDate) {
      return NextResponse.json(
        { error: "Blocked date not found" },
        { status: 404 }
      );
    }

    await prisma.blockedDate.delete({
      where: { id: blockId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting blocked date:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
