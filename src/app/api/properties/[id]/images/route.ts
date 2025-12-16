import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import { z } from "zod";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET - List all images for a property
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

    const images = await prisma.propertyImage.findMany({
      where: { propertyId: id },
      orderBy: { order: "asc" },
    });

    return NextResponse.json(images);
  } catch (error) {
    console.error("Error fetching images:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

const createImageSchema = z.object({
  url: z.string().url(),
  alt: z.string().optional(),
  isCover: z.boolean().optional(),
});

// POST - Add a new image to property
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
    const validation = createImageSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", details: validation.error.issues },
        { status: 400 }
      );
    }

    // Get current max order
    const maxOrderImage = await prisma.propertyImage.findFirst({
      where: { propertyId: id },
      orderBy: { order: "desc" },
    });
    const nextOrder = (maxOrderImage?.order ?? -1) + 1;

    // If this is marked as cover, unset other covers
    if (validation.data.isCover) {
      await prisma.propertyImage.updateMany({
        where: { propertyId: id, isCover: true },
        data: { isCover: false },
      });
    }

    const image = await prisma.propertyImage.create({
      data: {
        propertyId: id,
        url: validation.data.url,
        alt: validation.data.alt,
        isCover: validation.data.isCover ?? false,
        order: nextOrder,
      },
    });

    return NextResponse.json(image, { status: 201 });
  } catch (error) {
    console.error("Error creating image:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

const reorderSchema = z.object({
  imageIds: z.array(z.string()),
});

// PATCH - Reorder images
export async function PATCH(request: NextRequest, context: RouteContext) {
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
    const validation = reorderSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", details: validation.error.issues },
        { status: 400 }
      );
    }

    // Update order for each image
    const updates = validation.data.imageIds.map((imageId, index) =>
      prisma.propertyImage.update({
        where: { id: imageId },
        data: { order: index },
      })
    );

    await prisma.$transaction(updates);

    const images = await prisma.propertyImage.findMany({
      where: { propertyId: id },
      orderBy: { order: "asc" },
    });

    return NextResponse.json(images);
  } catch (error) {
    console.error("Error reordering images:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
