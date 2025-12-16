import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import { deleteFile } from "@/lib/upload";
import { z } from "zod";

interface RouteContext {
  params: Promise<{ id: string; imageId: string }>;
}

// DELETE - Remove an image
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id, imageId } = await context.params;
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

    // Get the image
    const image = await prisma.propertyImage.findFirst({
      where: { id: imageId, propertyId: id },
    });

    if (!image) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }

    // Delete the file from storage (if it's a local file)
    if (image.url.startsWith("/uploads/")) {
      await deleteFile(image.url);
    }

    // Delete from database
    await prisma.propertyImage.delete({
      where: { id: imageId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting image:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

const updateImageSchema = z.object({
  alt: z.string().optional(),
  isCover: z.boolean().optional(),
});

// PATCH - Update image (set as cover, update alt)
export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id, imageId } = await context.params;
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
    const validation = updateImageSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", details: validation.error.issues },
        { status: 400 }
      );
    }

    // If setting as cover, unset other covers first
    if (validation.data.isCover) {
      await prisma.propertyImage.updateMany({
        where: { propertyId: id, isCover: true },
        data: { isCover: false },
      });
    }

    const image = await prisma.propertyImage.update({
      where: { id: imageId },
      data: validation.data,
    });

    return NextResponse.json(image);
  } catch (error) {
    console.error("Error updating image:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
