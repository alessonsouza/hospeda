import { db, property, seasonPrice } from "@/db"
import { eq, and, lte, gte, isNotNull } from "drizzle-orm"
import { addDays, differenceInDays, startOfDay, eachDayOfInterval } from "date-fns"

export type Property = typeof property.$inferSelect
export type SeasonPrice = typeof seasonPrice.$inferSelect

export interface PriceBreakdown {
  nights: number
  dailyPrices: { date: Date; price: number; isSeasonPrice: boolean; seasonName?: string }[]
  averageNightlyRate: number
  subtotal: number
  cleaningFee: number
  extraGuestFee: number
  extraGuests: number
  discount: number
  total: number
}

export async function getSeasonPrice(
  propertyId: string,
  date: Date
): Promise<SeasonPrice | null> {
  const normalizedDate = startOfDay(date).toISOString()

  const result = await db.query.seasonPrice.findFirst({
    where: and(
      eq(seasonPrice.propertyId, propertyId),
      lte(seasonPrice.startDate, normalizedDate),
      gte(seasonPrice.endDate, normalizedDate)
    ),
  })

  return result ?? null
}

export async function calculatePrice(
  propertyId: string,
  checkIn: Date,
  checkOut: Date,
  guests: number
): Promise<PriceBreakdown | null> {
  const propertyResult = await db.query.property.findFirst({
    where: eq(property.id, propertyId),
  })

  if (!propertyResult) {
    return null
  }

  const nights = differenceInDays(checkOut, checkIn)

  if (nights <= 0) {
    return null
  }

  // Buscar precos sazonais para o periodo
  const seasonPrices = await db.query.seasonPrice.findMany({
    where: and(
      eq(seasonPrice.propertyId, propertyId),
      lte(seasonPrice.startDate, checkOut.toISOString()),
      gte(seasonPrice.endDate, checkIn.toISOString())
    ),
  })

  // Calcular preco para cada noite
  const dates = eachDayOfInterval({
    start: startOfDay(checkIn),
    end: startOfDay(addDays(checkOut, -1)), // Nao incluir o dia do checkout
  })

  const dailyPrices = dates.map((date) => {
    const normalizedDate = startOfDay(date)

    // Verificar se ha preco sazonal
    const seasonPriceItem = seasonPrices.find(
      (sp) =>
        normalizedDate >= startOfDay(new Date(sp.startDate)) &&
        normalizedDate <= startOfDay(new Date(sp.endDate))
    )

    if (seasonPriceItem) {
      return {
        date: normalizedDate,
        price: seasonPriceItem.price,
        isSeasonPrice: true,
        seasonName: seasonPriceItem.name,
      }
    }

    return {
      date: normalizedDate,
      price: propertyResult.basePrice,
      isSeasonPrice: false,
    }
  })

  const subtotal = dailyPrices.reduce((sum, day) => sum + day.price, 0)
  const averageNightlyRate = Math.round(subtotal / nights)

  // Calcular taxa de hospedes extras
  const extraGuests = Math.max(0, guests - propertyResult.minGuestsForFee)
  const extraGuestFee = extraGuests * propertyResult.extraGuestFee * nights

  // Total
  const total = subtotal + propertyResult.cleaningFee + extraGuestFee

  return {
    nights,
    dailyPrices,
    averageNightlyRate,
    subtotal,
    cleaningFee: propertyResult.cleaningFee,
    extraGuestFee,
    extraGuests,
    discount: 0,
    total,
  }
}

export async function validateBookingRules(
  propertyId: string,
  checkIn: Date,
  checkOut: Date,
  guests: number
): Promise<{ valid: boolean; errors: string[] }> {
  const propertyResult = await db.query.property.findFirst({
    where: eq(property.id, propertyId),
  })

  if (!propertyResult) {
    return { valid: false, errors: ["Propriedade nao encontrada"] }
  }

  const errors: string[] = []
  const nights = differenceInDays(checkOut, checkIn)
  const today = startOfDay(new Date())
  const minBookingDate = addDays(today, propertyResult.advanceNotice)

  // Verificar antecedencia minima
  if (startOfDay(checkIn) < minBookingDate) {
    errors.push(
      `Reservas devem ser feitas com pelo menos ${propertyResult.advanceNotice} dias de antecedencia`
    )
  }

  // Verificar minimo de noites
  if (nights < propertyResult.minNights) {
    errors.push(`Minimo de ${propertyResult.minNights} noites para reserva`)
  }

  // Verificar maximo de noites
  if (nights > propertyResult.maxNights) {
    errors.push(`Maximo de ${propertyResult.maxNights} noites por reserva`)
  }

  // Verificar numero de hospedes
  if (guests > propertyResult.maxGuests) {
    errors.push(`Maximo de ${propertyResult.maxGuests} hospedes`)
  }

  if (guests < 1) {
    errors.push("Minimo de 1 hospede")
  }

  // Verificar precos sazonais com minimo de noites especifico
  const seasonPricesWithMinNights = await db.query.seasonPrice.findMany({
    where: and(
      eq(seasonPrice.propertyId, propertyId),
      lte(seasonPrice.startDate, checkOut.toISOString()),
      gte(seasonPrice.endDate, checkIn.toISOString()),
      isNotNull(seasonPrice.minNights)
    ),
  })

  for (const season of seasonPricesWithMinNights) {
    if (season.minNights && nights < season.minNights) {
      errors.push(
        `Durante ${season.name}, o minimo de noites e ${season.minNights}`
      )
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}
