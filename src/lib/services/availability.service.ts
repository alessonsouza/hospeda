import { prisma } from "@/lib/prisma";
import { addDays, eachDayOfInterval, isWithinInterval, startOfDay } from "date-fns";

export interface DateAvailability {
  date: Date;
  available: boolean;
  reason?: "booking" | "blocked" | "past" | "advance_notice";
}

export async function isDateAvailable(
  propertyId: string,
  date: Date
): Promise<boolean> {
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    select: { advanceNotice: true },
  });

  if (!property) {
    return false;
  }

  const normalizedDate = startOfDay(date);
  const today = startOfDay(new Date());
  const minDate = addDays(today, property.advanceNotice);

  // Verificar se a data é passada ou dentro do período de antecedência
  if (normalizedDate < minDate) {
    return false;
  }

  // Verificar se há reserva confirmada que inclui a data
  const hasBooking = await prisma.booking.findFirst({
    where: {
      propertyId,
      status: { in: ["confirmed", "checked_in", "pending"] },
      checkIn: { lte: normalizedDate },
      checkOut: { gt: normalizedDate },
    },
  });

  if (hasBooking) {
    return false;
  }

  // Verificar se há bloqueio que inclui a data
  const hasBlock = await prisma.blockedDate.findFirst({
    where: {
      propertyId,
      startDate: { lte: normalizedDate },
      endDate: { gte: normalizedDate },
    },
  });

  if (hasBlock) {
    return false;
  }

  return true;
}

export async function getAvailabilityForRange(
  propertyId: string,
  startDate: Date,
  endDate: Date
): Promise<DateAvailability[]> {
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    select: { advanceNotice: true },
  });

  if (!property) {
    return [];
  }

  const today = startOfDay(new Date());
  const minDate = addDays(today, property.advanceNotice);

  // Buscar todas as reservas no período
  const bookings = await prisma.booking.findMany({
    where: {
      propertyId,
      status: { in: ["confirmed", "checked_in", "pending"] },
      OR: [
        {
          checkIn: { lte: endDate },
          checkOut: { gt: startDate },
        },
      ],
    },
    select: { checkIn: true, checkOut: true },
  });

  // Buscar todos os bloqueios no período
  const blocks = await prisma.blockedDate.findMany({
    where: {
      propertyId,
      OR: [
        {
          startDate: { lte: endDate },
          endDate: { gte: startDate },
        },
      ],
    },
    select: { startDate: true, endDate: true },
  });

  // Gerar lista de datas
  const dates = eachDayOfInterval({
    start: startOfDay(startDate),
    end: startOfDay(endDate),
  });

  return dates.map((date) => {
    const normalizedDate = startOfDay(date);

    // Verificar se é passado
    if (normalizedDate < today) {
      return { date: normalizedDate, available: false, reason: "past" as const };
    }

    // Verificar período de antecedência
    if (normalizedDate < minDate) {
      return {
        date: normalizedDate,
        available: false,
        reason: "advance_notice" as const,
      };
    }

    // Verificar reservas
    const hasBooking = bookings.some(
      (booking) =>
        normalizedDate >= startOfDay(booking.checkIn) &&
        normalizedDate < startOfDay(booking.checkOut)
    );

    if (hasBooking) {
      return {
        date: normalizedDate,
        available: false,
        reason: "booking" as const,
      };
    }

    // Verificar bloqueios
    const hasBlock = blocks.some(
      (block) =>
        normalizedDate >= startOfDay(block.startDate) &&
        normalizedDate <= startOfDay(block.endDate)
    );

    if (hasBlock) {
      return {
        date: normalizedDate,
        available: false,
        reason: "blocked" as const,
      };
    }

    return { date: normalizedDate, available: true };
  });
}

export async function checkDateRangeAvailable(
  propertyId: string,
  checkIn: Date,
  checkOut: Date
): Promise<{ available: boolean; unavailableDates: Date[] }> {
  const availability = await getAvailabilityForRange(
    propertyId,
    checkIn,
    addDays(checkOut, -1) // Não incluir o dia do checkout
  );

  const unavailableDates = availability
    .filter((d) => !d.available)
    .map((d) => d.date);

  return {
    available: unavailableDates.length === 0,
    unavailableDates,
  };
}
