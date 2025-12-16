import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createBooking } from "@/lib/services/booking.service";
import { bookingFormSchema } from "@/lib/validations/booking";

export async function POST(request: NextRequest) {
  try {
    const tenantSlug = request.headers.get("x-tenant-slug");

    if (!tenantSlug) {
      return NextResponse.json(
        { error: "Tenant não identificado" },
        { status: 400 }
      );
    }

    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
    });

    if (!tenant) {
      return NextResponse.json(
        { error: "Tenant não encontrado" },
        { status: 404 }
      );
    }

    const body = await request.json();

    // Parse das datas
    const data = {
      ...body,
      checkIn: new Date(body.checkIn),
      checkOut: new Date(body.checkOut),
    };

    // Validar dados
    const parsed = bookingFormSchema.safeParse(data);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dados inválidos",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // Criar reserva
    const result = await createBooking(tenant.id, parsed.data);

    if (!result.success) {
      return NextResponse.json(
        {
          error: result.error,
          errors: result.errors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Erro ao criar reserva:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
