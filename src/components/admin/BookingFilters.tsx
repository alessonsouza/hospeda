import { useNavigate, useSearch } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const statusOptions = [
  { value: "all", label: "Todos os status" },
  { value: "pending", label: "Pendentes" },
  { value: "confirmed", label: "Confirmadas" },
  { value: "cancelled", label: "Canceladas" },
]

export function BookingFilters() {
  const navigate = useNavigate()
  const search = useSearch({ from: "/admin/bookings/" })
  const currentStatus = (search as { status?: string }).status || "all"

  const handleStatusChange = (value: string) => {
    navigate({
      to: "/admin/bookings",
      search: value === "all" ? {} : { status: value },
    })
  }

  const handleClearFilters = () => {
    navigate({ to: "/admin/bookings", search: {} })
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Select value={currentStatus} onValueChange={handleStatusChange}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Filtrar por status" />
        </SelectTrigger>
        <SelectContent>
          {statusOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {currentStatus !== "all" && (
        <Button variant="ghost" size="sm" onClick={handleClearFilters}>
          Limpar filtros
        </Button>
      )}
    </div>
  )
}
