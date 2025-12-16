import { prisma } from "@/lib/prisma";
import { addDays, differenceInDays, startOfDay, eachDayOfInterval } from "date-fns";
import type { Property, SeasonPrice } from "@prisma/client";

export interface PriceBreakdown {
  nights: number;
  dailyPrices: { date: Date; price: number; isSeasonPrice: boolean; seasonName?: string }[];
  averageNightlyRate: number;
  subtotal: number;
  cleaningFee: number;
  extraGuestFee: number;
  extraGuests: number;
  discount: number;
  total: number;
}

export async function getSeasonPrice(
  propertyId: string,
  date: Date
): Promise<SeasonPrice | null> {
  const normalizedDate = startOfDay(date);

  return prisma.seasonPrice.findFirst({
    where: {
      propertyId,
      startDate: { lte: normalizedDate },
      endDate: { gte: normalizedDate },
    },
  });
}

export async function calculatePrice(
  propertyId: string,
  checkIn: Date,
  checkOut: Date,
  guests: number
): Promise<PriceBreakdown | null> {
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
  });

  if (!property) {
    return null;
  }

  const nights = differenceInDays(checkOut, checkIn);

  if (nights <= 0) {
    return null;
  }

  // Buscar preços sazonais para o período
  const seasonPrices = await prisma.seasonPrice.findMany({
    where: {
      propertyId,
      OR: [
        {
          startDate: { lte: checkOut },
          endDate: { gte: checkIn },
        },
      ],
    },
  });

  // Calcular preço para cada noite
  const dates = eachDayOfInterval({
    start: startOfDay(checkIn),
    end: startOfDay(addDays(checkOut, -1)), // Não incluir o dia do checkout
  });

  const dailyPrices = dates.map((date) => {
    const normalizedDate = startOfDay(date);

    // Verificar se há preço sazonal
    const seasonPrice = seasonPrices.find(
      (sp) =>
        normalizedDate >= startOfDay(sp.startDate) &&
        normalizedDate <= startOfDay(sp.endDate)
    );

    if (seasonPrice) {
      return {
        date: normalizedDate,
        price: seasonPrice.price,
        isSeasonPrice: true,
        seasonName: seasonPrice.name,
      };
    }

    return {
      date: normalizedDate,
      price: property.basePrice,
      isSeasonPrice: false,
    };
  });

  const subtotal = dailyPrices.reduce((sum, day) => sum + day.price, 0);
  const averageNightlyRate = Math.round(subtotal / nights);

  // Calcular taxa de hóspedes extras
  const extraGuests = Math.max(0, guests - property.minGuestsForFee);
  const extraGuestFee = extraGuests * property.extraGuestFee * nights;

  // Total
  const total = subtotal + property.cleaningFee + extraGuestFee;

  return {
    nights,
    dailyPrices,
    averageNightlyRate,
    subtotal,
    cleaningFee: property.cleaningFee,
    extraGuestFee,
    extraGuests,
    discount: 0,
    total,
  };
}

export async function validateBookingRules(
  propertyId: string,
  checkIn: Date,
  checkOut: Date,
  guests: number
): Promise<{ valid: boolean; errors: string[] }> {
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
  });

  if (!property) {
    return { valid: false, errors: ["Propriedade não encontrada"] };
  }

  const errors: string[] = [];
  const nights = differenceInDays(checkOut, checkIn);
  const today = startOfDay(new Date());
  const minBookingDate = addDays(today, property.advanceNotice);

  // Verificar antecedência mínima
  if (startOfDay(checkIn) < minBookingDate) {
    errors.push(
      `Reservas devem ser feitas com pelo menos ${property.advanceNotice} dias de antecedência`
    );
  }

  // Verificar mínimo de noites
  if (nights < property.minNights) {
    errors.push(`Mínimo de ${property.minNights} noites para reserva`);
  }

  // Verificar máximo de noites
  if (nights > property.maxNights) {
    errors.push(`Máximo de ${property.maxNights} noites por reserva`);
  }

  // Verificar número de hóspedes
  if (guests > property.maxGuests) {
    errors.push(`Máximo de ${property.maxGuests} hóspedes`);
  }

  if (guests < 1) {
    errors.push("Mínimo de 1 hóspede");
  }

  // Verificar preços sazonais com mínimo de noites específico
  const seasonPrices = await prisma.seasonPrice.findMany({
    where: {
      propertyId,
      startDate: { lte: checkOut },
      endDate: { gte: checkIn },
      minNights: { not: null },
    },
  });

  for (const season of seasonPrices) {
    if (season.minNights && nights < season.minNights) {
      errors.push(
        `Durante ${season.name}, o mínimo de noites é ${season.minNights}`
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
