import { useState } from "react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { CalendarIcon, Minus, Plus, Search, Users } from "lucide-react"
import type { DateRange } from "react-day-picker"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

interface SearchWidgetProps {
  primaryColor: string
  onSearch: (params: { checkIn: Date | undefined; checkOut: Date | undefined; guests: number }) => void
  className?: string
}

export function SearchWidget({ primaryColor, onSearch, className }: SearchWidgetProps) {
  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  const [guests, setGuests] = useState(2)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [guestsOpen, setGuestsOpen] = useState(false)

  const handleSearch = () => {
    onSearch({
      checkIn: dateRange?.from,
      checkOut: dateRange?.to,
      guests,
    })

    // Scroll to properties section
    const element = document.getElementById("cabanas")
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
    }
  }

  const handleDateSelect = (range: DateRange | undefined) => {
    if (!range?.from) {
      setDateRange(undefined)
      return
    }

    // If both dates selected and are different, close calendar
    if (range.from && range.to && range.from.getTime() !== range.to.getTime()) {
      setDateRange(range)
      setCalendarOpen(false)
      return
    }

    setDateRange({ from: range.from, to: undefined })
  }

  return (
    <div className={cn("w-full max-w-3xl mx-auto", className)}>
      <div className="bg-white/15 backdrop-blur-xl rounded-2xl shadow-2xl p-2 md:p-3 border border-white/20">
        <div className="flex flex-col md:flex-row gap-2 md:gap-0">
          {/* Date Picker */}
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen} modal={true}>
            <PopoverTrigger asChild>
              <button
                className={cn(
                  "flex items-center gap-3 px-4 py-3 md:py-4 rounded-xl md:rounded-l-xl md:rounded-r-none flex-1 text-left transition-colors hover:bg-white/10",
                  "border border-white/10 md:border-r-0 bg-white/5"
                )}
              >
                <CalendarIcon className="h-5 w-5 text-white/70 shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-medium text-white/60 uppercase tracking-wide">
                    Check-in / Check-out
                  </span>
                  <span className={cn(
                    "text-sm font-medium truncate",
                    dateRange?.from ? "text-white" : "text-white/50"
                  )}>
                    {dateRange?.from ? (
                      dateRange.to ? (
                        `${format(dateRange.from, "dd MMM", { locale: ptBR })} - ${format(dateRange.to, "dd MMM", { locale: ptBR })}`
                      ) : (
                        `${format(dateRange.from, "dd MMM", { locale: ptBR })} - Selecione`
                      )
                    ) : (
                      "Selecione as datas"
                    )}
                  </span>
                </div>
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-cabin-brown-900/95 backdrop-blur-xl border-white/20" align="start" side="bottom" sideOffset={8}>
              <Calendar
                mode="range"
                defaultMonth={dateRange?.from || new Date()}
                selected={dateRange}
                onSelect={handleDateSelect}
                numberOfMonths={2}
                disabled={(date) => date < new Date()}
                locale={ptBR}
                className="rounded-xl text-white"
              />
            </PopoverContent>
          </Popover>

          {/* Divider - desktop only */}
          <div className="hidden md:block w-px bg-white/15 my-3" />

          {/* Guests Picker */}
          <Popover open={guestsOpen} onOpenChange={setGuestsOpen}>
            <PopoverTrigger asChild>
              <button
                className={cn(
                  "flex items-center gap-3 px-4 py-3 md:py-4 flex-1 text-left transition-colors hover:bg-white/10",
                  "border border-white/10 rounded-xl md:rounded-none md:border-l-0 md:border-r-0 bg-white/5"
                )}
              >
                <Users className="h-5 w-5 text-white/70 shrink-0" />
                <div className="flex flex-col">
                  <span className="text-xs font-medium text-white/60 uppercase tracking-wide">
                    Hóspedes
                  </span>
                  <span className="text-sm font-medium text-white">
                    {guests} {guests === 1 ? "hóspede" : "hóspedes"}
                  </span>
                </div>
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 bg-cabin-brown-900/95 backdrop-blur-xl border-white/20" align="center" side="bottom" sideOffset={8}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-white/80">
                  Número de hóspedes
                </span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setGuests(Math.max(1, guests - 1))}
                    disabled={guests <= 1}
                    className="p-2 rounded-full border border-white/30 hover:border-white/50 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Minus className="h-4 w-4 text-white/70" />
                  </button>
                  <span className="w-8 text-center font-semibold text-white">
                    {guests}
                  </span>
                  <button
                    onClick={() => setGuests(Math.min(20, guests + 1))}
                    disabled={guests >= 20}
                    className="p-2 rounded-full border border-white/30 hover:border-white/50 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Plus className="h-4 w-4 text-white/70" />
                  </button>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          {/* Search Button */}
          <Button
            onClick={handleSearch}
            className="h-auto py-3 md:py-4 px-6 md:px-8 rounded-xl md:rounded-l-none md:rounded-r-xl text-white font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] hover:brightness-110 backdrop-blur-sm border border-white/20"
            style={{ backgroundColor: primaryColor }}
          >
            <Search className="h-5 w-5 mr-2" />
            <span className="hidden sm:inline">Buscar Cabanas</span>
            <span className="sm:hidden">Buscar</span>
          </Button>
        </div>
      </div>
    </div>
  )
}
