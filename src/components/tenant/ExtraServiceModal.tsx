import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

interface ExtraService {
  id: string
  name: string
  description: string | null
  price: number | null
  priceType: string
  icon: string | null
  image: string | null
  category: string
}

interface ExtraServiceModalProps {
  service: ExtraService | null
  isOpen: boolean
  onClose: () => void
  onAddToBooking?: (service: ExtraService) => void
  primaryColor: string
}

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100)
}

const categoryLabels: Record<string, string> = {
  food: "Alimentacao",
  celebration: "Celebracao",
  decoration: "Decoracao",
  convenience: "Conveniencia",
  other: "Outros",
}

export function ExtraServiceModal({
  service,
  isOpen,
  onClose,
  onAddToBooking,
  primaryColor,
}: ExtraServiceModalProps) {
  if (!service) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="sr-only">
          <DialogTitle>{service.name}</DialogTitle>
        </DialogHeader>

        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 z-10"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Image or Icon */}
        {service.image ? (
          <div className="aspect-video w-full overflow-hidden rounded-lg bg-gray-100 -mt-6 -mx-6 mb-4">
            <img
              src={service.image}
              alt={service.name}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div
            className="w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center text-4xl"
            style={{ backgroundColor: `${primaryColor}15` }}
          >
            {service.icon || "✨"}
          </div>
        )}

        {/* Category Badge */}
        <div className="flex justify-center mb-2">
          <span
            className="text-xs font-medium px-3 py-1 rounded-full"
            style={{
              backgroundColor: `${primaryColor}15`,
              color: primaryColor,
            }}
          >
            {categoryLabels[service.category] || service.category}
          </span>
        </div>

        {/* Title */}
        <h2 className="text-xl font-bold text-gray-900 text-center">
          {service.name}
        </h2>

        {/* Price */}
        <div className="text-center">
          {service.priceType === "quote" ? (
            <span className="text-gray-500 italic">Sob consulta</span>
          ) : service.price ? (
            <span
              className="text-2xl font-bold"
              style={{ color: primaryColor }}
            >
              {formatCurrency(service.price)}
            </span>
          ) : null}
        </div>

        {/* Description */}
        {service.description && (
          <p className="text-gray-600 text-center leading-relaxed">
            {service.description}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-3 mt-4">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Fechar
          </Button>
          {onAddToBooking && service.priceType !== "quote" && (
            <Button
              className="flex-1"
              style={{ backgroundColor: primaryColor }}
              onClick={() => onAddToBooking(service)}
            >
              Incluir na Reserva
            </Button>
          )}
        </div>

        {service.priceType === "quote" && (
          <p className="text-xs text-gray-500 text-center">
            Entre em contato para solicitar este servico
          </p>
        )}
      </DialogContent>
    </Dialog>
  )
}
