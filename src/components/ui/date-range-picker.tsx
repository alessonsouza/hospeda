import * as React from "react"
import { format, isSameDay, startOfDay } from "date-fns"
import { ptBR } from "date-fns/locale"
import { CalendarIcon } from "lucide-react"
import type { DateRange } from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface DateRangePickerProps {
  value?: DateRange
  onChange: (range: DateRange | undefined) => void
  placeholder?: string
  numberOfMonths?: number
  minDate?: Date
  disabledDates?: Date[]
  className?: string
  primaryColor?: string
}

export function DateRangePicker({
  value,
  onChange,
  placeholder = "Selecione as datas",
  numberOfMonths = 2,
  minDate,
  disabledDates = [],
  className,
  primaryColor,
}: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false)

  // Função para verificar se uma data está desabilitada
  const isDateDisabled = React.useCallback(
    (date: Date) => {
      const normalizedDate = startOfDay(date)

      // Verificar se está antes da data mínima
      if (minDate && normalizedDate < startOfDay(minDate)) {
        return true
      }

      // Verificar se está na lista de datas desabilitadas
      return disabledDates.some((disabledDate) =>
        isSameDay(normalizedDate, startOfDay(disabledDate))
      )
    },
    [minDate, disabledDates]
  )

const handleSelect = (range: DateRange | undefined) => {
  // Se não há range, limpa
  if (!range?.from) {
    onChange(undefined)
    return
  }

  // Se já temos um range completo (from e to são diferentes)
  const hasCompleteRange = value?.from && value?.to &&
                           value.from.getTime() !== value.to.getTime()

  if (hasCompleteRange && range.from && range.to) {
    // Descobrir qual data o usuário realmente clicou
    // Comparar range recebido com value atual
    let clickedDate: Date | undefined

    // Se from mudou, o usuário clicou em uma data antes do from original
    if (range.from.getTime() !== value.from!.getTime()) {
      clickedDate = range.from
    }
    // Se to mudou, o usuário clicou em uma data depois do to original
    else if (range.to.getTime() !== value.to!.getTime()) {
      clickedDate = range.to
    }
    // Se nenhum mudou mas recebemos um range, pode ser clique dentro do range
    else {
      // Nesse caso, usamos o to como a data clicada (comportamento padrão)
      clickedDate = range.to
    }

    // Reseta para nova seleção com a data clicada
    onChange({ from: clickedDate, to: undefined })
    return
  }

  // Se o range tem from e to diferentes, seleção está completa
  if (range.from && range.to && range.from.getTime() !== range.to.getTime()) {
    onChange(range)
    setOpen(false)
    return
  }

  // Apenas primeira data selecionada, aguarda segunda
  onChange({ from: range.from, to: undefined })
}
  
  return (
    <Popover open={open} onOpenChange={setOpen} modal={true}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !value && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {value?.from ? (
            value.to ? (
              <>
                {format(value.from, "dd/MM/yyyy", { locale: ptBR })} -{" "}
                {format(value.to, "dd/MM/yyyy", { locale: ptBR })}
              </>
            ) : (
              <>
                {format(value.from, "dd/MM/yyyy", { locale: ptBR })} - Selecione saída
              </>
            )
          ) : (
            placeholder
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-0"
        align="start"
        side="bottom"
        sideOffset={4}
      >
        <Calendar
          mode="range"
          defaultMonth={value?.from || new Date()}
          selected={value}
          onSelect={handleSelect}
          numberOfMonths={numberOfMonths}
          disabled={isDateDisabled}
          locale={ptBR}
          style={primaryColor ? {
            "--primary": primaryColor,
            "--accent": `color-mix(in srgb, ${primaryColor} 20%, transparent)`,
          } as React.CSSProperties : undefined}
        />
      </PopoverContent>
    </Popover>
  )
}
