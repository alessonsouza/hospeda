import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import { z } from "zod";

// GET - Retornar configurações do tenant atual
export async function GET() {
  try {
    const headersList = await headers();
    const tenantSlug = headersList.get(TENANT_SLUG_HEADER);

    if (!tenantSlug) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 400 });
    }

    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
      select: {
        id: true,
        name: true,
        slug: true,
        logo: true,
        primaryColor: true,
        ownerName: true,
        ownerEmail: true,
        ownerPhone: true,
        pixKey: true,
        pixKeyType: true,
      },
    });

    if (!tenant) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 400 });
    }

    return NextResponse.json(tenant);
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

const updateSettingsSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres").optional(),
  logo: z.string().url().nullish(),
  primaryColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Cor deve estar no formato #RRGGBB")
    .optional(),
  ownerName: z
    .string()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .optional(),
  ownerEmail: z.string().email("Email invalido").optional(),
  ownerPhone: z.string().min(10, "Telefone invalido").nullish(),
  pixKey: z.string().nullish(),
  pixKeyType: z.enum(["cpf", "cnpj", "email", "phone", "random"]).nullish(),
});

// PATCH - Atualizar configurações
export async function PATCH(request: NextRequest) {
  try {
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

    const body = await request.json();
    const validation = updateSettingsSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", details: validation.error.issues },
        { status: 400 }
      );
    }

    const updatedTenant = await prisma.tenant.update({
      where: { id: tenant.id },
      data: validation.data,
      select: {
        id: true,
        name: true,
        slug: true,
        logo: true,
        primaryColor: true,
        ownerName: true,
        ownerEmail: true,
        ownerPhone: true,
        pixKey: true,
        pixKeyType: true,
      },
    });

    return NextResponse.json(updatedTenant);
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
