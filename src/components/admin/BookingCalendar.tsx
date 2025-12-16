"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Property {
  id: string;
  name: string;
}

interface Booking {
  id: string;
  checkIn: Date;
  checkOut: Date;
  guestName: string;
  status: string;
  property: Property;
}

interface BlockedDate {
  id: string;
  startDate: Date;
  endDate: Date;
  reason: string | null;
  property: Property;
}

interface BookingCalendarProps {
  properties: Property[];
  bookings: Booking[];
  blockedDates: BlockedDate[];
  selectedMonth: number;
  selectedYear: number;
  selectedPropertyId: string | null;
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-200 text-yellow-800",
  confirmed: "bg-green-200 text-green-800",
  cancelled: "bg-red-200 text-red-800",
};

export function BookingCalendar({
  properties,
  bookings,
  blockedDates,
  selectedMonth,
  selectedYear,
  selectedPropertyId,
}: BookingCalendarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentDate = new Date(selectedYear, selectedMonth, 1);
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Adicionar dias do mes anterior para completar a primeira semana
  const startDay = monthStart.getDay();
  const prevMonthDays: Date[] = [];
  for (let i = startDay - 1; i >= 0; i--) {
    const date = new Date(selectedYear, selectedMonth, -i);
    prevMonthDays.push(date);
  }

  // Adicionar dias do proximo mes para completar a ultima semana
  const endDay = monthEnd.getDay();
  const nextMonthDays: Date[] = [];
  for (let i = 1; i < 7 - endDay; i++) {
    const date = new Date(selectedYear, selectedMonth + 1, i);
    nextMonthDays.push(date);
  }

  const allDays = [...prevMonthDays, ...days, ...nextMonthDays];

  const navigateMonth = (direction: number) => {
    const newDate = new Date(selectedYear, selectedMonth + direction, 1);
    const params = new URLSearchParams(searchParams.toString());
    params.set("month", newDate.getMonth().toString());
    params.set("year", newDate.getFullYear().toString());
    router.push(`/admin/bookings/calendar?${params.toString()}`);
  };

  const handlePropertyChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete("propertyId");
    } else {
      params.set("propertyId", value);
    }
    router.push(`/admin/bookings/calendar?${params.toString()}`);
  };

  const getBookingsForDay = (day: Date) => {
    return bookings.filter((booking) => {
      const checkIn = new Date(booking.checkIn);
      const checkOut = new Date(booking.checkOut);
      return day >= checkIn && day < checkOut;
    });
  };

  const getBlockedForDay = (day: Date) => {
    return blockedDates.filter((blocked) => {
      const start = new Date(blocked.startDate);
      const end = new Date(blocked.endDate);
      return day >= start && day <= end;
    });
  };

  const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"];

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => navigateMonth(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-lg font-semibold w-48 text-center">
            {format(currentDate, "MMMM yyyy", { locale: ptBR })}
          </h2>
          <Button variant="outline" size="icon" onClick={() => navigateMonth(1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <Select
          value={selectedPropertyId || "all"}
          onValueChange={handlePropertyChange}
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filtrar propriedade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as propriedades</SelectItem>
            {properties.map((property) => (
              <SelectItem key={property.id} value={property.id}>
                {property.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Calendar Grid */}
      <div className="rounded-lg border bg-white shadow-sm overflow-hidden">
        {/* Week days header */}
        <div className="grid grid-cols-7 bg-gray-50 border-b">
          {weekDays.map((day) => (
            <div
              key={day}
              className="p-2 text-center text-sm font-medium text-gray-500"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar days */}
        <div className="grid grid-cols-7">
          {allDays.map((day, index) => {
            const dayBookings = getBookingsForDay(day);
            const dayBlocked = getBlockedForDay(day);
            const isCurrentMonth = isSameMonth(day, currentDate);
            const isDayToday = isToday(day);

            return (
              <div
                key={index}
                className={`min-h-[100px] border-b border-r p-1 ${
                  !isCurrentMonth ? "bg-gray-50" : ""
                }`}
              >
                <div
                  className={`mb-1 text-sm font-medium ${
                    !isCurrentMonth
                      ? "text-gray-400"
                      : isDayToday
                      ? "text-emerald-600"
                      : "text-gray-900"
                  }`}
                >
                  <span
                    className={
                      isDayToday
                        ? "flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white"
                        : ""
                    }
                  >
                    {format(day, "d")}
                  </span>
                </div>

                <div className="space-y-1">
                  {dayBlocked.map((blocked) => (
                    <div
                      key={blocked.id}
                      className="rounded bg-gray-300 px-1 py-0.5 text-xs text-gray-700 truncate"
                      title={blocked.reason || "Bloqueado"}
                    >
                      Bloqueado
                    </div>
                  ))}

                  {dayBookings.slice(0, 2).map((booking) => (
                    <div
                      key={booking.id}
                      className={`rounded px-1 py-0.5 text-xs truncate ${
                        statusColors[booking.status] || "bg-gray-200"
                      }`}
                      title={`${booking.guestName} - ${booking.property.name}`}
                    >
                      {booking.guestName.split(" ")[0]}
                    </div>
                  ))}

                  {dayBookings.length > 2 && (
                    <div className="text-xs text-gray-500">
                      +{dayBookings.length - 2} mais
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-yellow-200" />
          <span>Pendente</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-green-200" />
          <span>Confirmada</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-red-200" />
          <span>Cancelada</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-gray-300" />
          <span>Bloqueado</span>
        </div>
      </div>
    </div>
  );
}
