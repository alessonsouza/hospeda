import { db, property, booking, blockedDate } from "@/db"
import { eq, and, lte, gt, gte, inArray, or } from "drizzle-orm"
import { addDays, eachDayOfInterval, startOfDay, subMinutes } from "date-fns"

// Tempo limite para reservas pendentes (10 minutos)
const PENDING_BOOKING_TIMEOUT_MINUTES = 10

export interface DateAvailability {
  date: Date
  available: boolean
  reason?: "booking" | "blocked" | "past" | "advance_notice"
}

export async function isDateAvailable(
  propertyId: string,
  date: Date
): Promise<boolean> {
  const propertyResult = await db.query.property.findFirst({
    where: eq(property.id, propertyId),
    columns: { advanceNotice: true },
  })

  if (!propertyResult) {
    return false
  }

  const normalizedDate = startOfDay(date)
  const today = startOfDay(new Date())
  const now = new Date()
  const minDate = addDays(today, propertyResult.advanceNotice)
  const pendingCutoff = subMinutes(now, PENDING_BOOKING_TIMEOUT_MINUTES).toISOString()

  // Verificar se a data é passada ou dentro do período de antecedência
  if (normalizedDate < minDate) {
    return false
  }

  const normalizedDateStr = normalizedDate.toISOString()

  // Verificar se há reserva confirmada ou pending válida que inclui a data
  const hasBooking = await db.query.booking.findFirst({
    where: and(
      eq(booking.propertyId, propertyId),
      lte(booking.checkIn, normalizedDateStr),
      gt(booking.checkOut, normalizedDateStr),
      or(
        inArray(booking.status, ["confirmed", "checked_in"]),
        and(
          eq(booking.status, "pending"),
          gte(booking.createdAt, pendingCutoff)
        )
      )
    ),
  })

  if (hasBooking) {
    return false
  }

  // Verificar se há bloqueio que inclui a data
  const hasBlock = await db.query.blockedDate.findFirst({
    where: and(
      eq(blockedDate.propertyId, propertyId),
      lte(blockedDate.startDate, normalizedDateStr),
      gte(blockedDate.endDate, normalizedDateStr)
    ),
  })

  if (hasBlock) {
    return false
  }

  return true
}

export async function getAvailabilityForRange(
  propertyId: string,
  startDate: Date,
  endDate: Date
): Promise<DateAvailability[]> {
  const propertyResult = await db.query.property.findFirst({
    where: eq(property.id, propertyId),
    columns: { advanceNotice: true },
  })

  if (!propertyResult) {
    return []
  }

  const today = startOfDay(new Date())
  const now = new Date()
  const minDate = addDays(today, propertyResult.advanceNotice)
  const pendingCutoff = subMinutes(now, PENDING_BOOKING_TIMEOUT_MINUTES).toISOString()

  const startDateStr = startDate.toISOString()
  const endDateStr = endDate.toISOString()

  // Buscar todas as reservas no período
  // Para reservas pending, só considerar as criadas nos últimos 10 minutos
  const bookings = await db.query.booking.findMany({
    where: and(
      eq(booking.propertyId, propertyId),
      lte(booking.checkIn, endDateStr),
      gt(booking.checkOut, startDateStr),
      or(
        // Reservas confirmadas ou em andamento
        inArray(booking.status, ["confirmed", "checked_in"]),
        // Reservas pending criadas nos últimos 10 minutos
        and(
          eq(booking.status, "pending"),
          gte(booking.createdAt, pendingCutoff)
        )
      )
    ),
    columns: { checkIn: true, checkOut: true },
  })

  // Buscar todos os bloqueios no período
  const blocks = await db.query.blockedDate.findMany({
    where: and(
      eq(blockedDate.propertyId, propertyId),
      lte(blockedDate.startDate, endDateStr),
      gte(blockedDate.endDate, startDateStr)
    ),
    columns: { startDate: true, endDate: true },
  })

  // Gerar lista de datas
  const dates = eachDayOfInterval({
    start: startOfDay(startDate),
    end: startOfDay(endDate),
  })

  return dates.map((date) => {
    const normalizedDate = startOfDay(date)

    // Verificar se é passado
    if (normalizedDate < today) {
      return { date: normalizedDate, available: false, reason: "past" as const }
    }

    // Verificar período de antecedência
    if (normalizedDate < minDate) {
      return {
        date: normalizedDate,
        available: false,
        reason: "advance_notice" as const,
      }
    }

    // Verificar reservas
    const hasBooking = bookings.some(
      (b) =>
        normalizedDate >= startOfDay(new Date(b.checkIn)) &&
        normalizedDate < startOfDay(new Date(b.checkOut))
    )

    if (hasBooking) {
      return {
        date: normalizedDate,
        available: false,
        reason: "booking" as const,
      }
    }

    // Verificar bloqueios
    const hasBlock = blocks.some(
      (block) =>
        normalizedDate >= startOfDay(new Date(block.startDate)) &&
        normalizedDate <= startOfDay(new Date(block.endDate))
    )

    if (hasBlock) {
      return {
        date: normalizedDate,
        available: false,
        reason: "blocked" as const,
      }
    }

    return { date: normalizedDate, available: true }
  })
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
  )

  const unavailableDates = availability
    .filter((d) => !d.available)
    .map((d) => d.date)

  return {
    available: unavailableDates.length === 0,
    unavailableDates,
  }
}
