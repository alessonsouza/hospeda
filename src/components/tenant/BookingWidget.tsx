"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format, differenceInDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { CalendarIcon, Users, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DateRange } from "react-day-picker";

interface BookingWidgetProps {
  propertyId: string;
  basePrice: number;
  cleaningFee: number;
  extraGuestFee: number;
  minGuestsForFee: number;
  maxGuests: number;
  minNights: number;
  primaryColor: string;
}

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export function BookingWidget({
  propertyId,
  basePrice,
  cleaningFee,
  extraGuestFee,
  minGuestsForFee,
  maxGuests,
  minNights,
  primaryColor,
}: BookingWidgetProps) {
  const router = useRouter();
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [guests, setGuests] = useState(2);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const nights =
    dateRange?.from && dateRange?.to
      ? differenceInDays(dateRange.to, dateRange.from)
      : 0;

  const extraGuests = Math.max(0, guests - minGuestsForFee);
  const subtotal = basePrice * nights;
  const extraGuestTotal = extraGuestFee * extraGuests * nights;
  const total = subtotal + cleaningFee + extraGuestTotal;

  const canBook = nights >= minNights && guests > 0;

  const handleReserve = () => {
    if (!dateRange?.from || !dateRange?.to) return;

    const params = new URLSearchParams({
      propertyId,
      checkIn: dateRange.from.toISOString(),
      checkOut: dateRange.to.toISOString(),
      guests: guests.toString(),
    });

    router.push(`/booking/new?${params.toString()}`);
  };

  return (
    <Card className="sticky top-24 shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold">{formatCurrency(basePrice)}</span>
          <span className="text-gray-500">/ noite</span>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Seletor de datas */}
        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal",
                !dateRange && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateRange?.from ? (
                dateRange.to ? (
                  <>
                    {format(dateRange.from, "dd/MM/yyyy", { locale: ptBR })} -{" "}
                    {format(dateRange.to, "dd/MM/yyyy", { locale: ptBR })}
                  </>
                ) : (
                  format(dateRange.from, "dd/MM/yyyy", { locale: ptBR })
                )
              ) : (
                "Selecione as datas"
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={dateRange?.from}
              selected={dateRange}
              onSelect={(range) => {
                setDateRange(range);
                if (range?.from && range?.to) {
                  setIsCalendarOpen(false);
                }
              }}
              numberOfMonths={2}
              disabled={(date) => date < new Date()}
              locale={ptBR}
            />
          </PopoverContent>
        </Popover>

        {/* Seletor de hospedes */}
        <div className="flex items-center justify-between p-3 border rounded-md">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-gray-500" />
            <span className="text-sm">Hospedes</span>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setGuests((g) => Math.max(1, g - 1))}
              disabled={guests <= 1}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-8 text-center font-medium">{guests}</span>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setGuests((g) => Math.min(maxGuests, g + 1))}
              disabled={guests >= maxGuests}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Resumo de precos */}
        {nights > 0 && (
          <div className="space-y-2 pt-4 border-t">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">
                {formatCurrency(basePrice)} x {nights} noites
              </span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            {cleaningFee > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Taxa de limpeza</span>
                <span>{formatCurrency(cleaningFee)}</span>
              </div>
            )}
            {extraGuestTotal > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">
                  Hospedes extras ({extraGuests})
                </span>
                <span>{formatCurrency(extraGuestTotal)}</span>
              </div>
            )}
            <div className="flex justify-between font-semibold pt-2 border-t">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
        )}

        {nights > 0 && nights < minNights && (
          <p className="text-sm text-red-500">
            Minimo de {minNights} noites para reserva
          </p>
        )}
      </CardContent>

      <CardFooter>
        <Button
          className="w-full"
          size="lg"
          style={{ backgroundColor: primaryColor }}
          disabled={!canBook}
          onClick={handleReserve}
        >
          Reservar
        </Button>
      </CardFooter>
    </Card>
  );
}
