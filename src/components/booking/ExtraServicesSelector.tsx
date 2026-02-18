import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Sparkles, Plus, Minus } from "lucide-react"
import { Button } from "@/components/ui/button"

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

export interface SelectedExtraService {
  serviceId: string
  quantity: number
  notes: string
  price: number
}

interface ExtraServicesSelectorProps {
  services: ExtraService[]
  selectedServices: SelectedExtraService[]
  onSelectionChange: (selected: SelectedExtraService[]) => void
  primaryColor: string
}

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100)
}

export function ExtraServicesSelector({
  services,
  selectedServices,
  onSelectionChange,
  primaryColor,
}: ExtraServicesSelectorProps) {
  const [expandedNotes, setExpandedNotes] = useState<string | null>(null)

  if (services.length === 0) return null

  const activeServices = services.filter(s => s.priceType !== "quote")

  const isSelected = (serviceId: string) =>
    selectedServices.some((s) => s.serviceId === serviceId)

  const getSelectedService = (serviceId: string) =>
    selectedServices.find((s) => s.serviceId === serviceId)

  const toggleService = (service: ExtraService) => {
    if (isSelected(service.id)) {
      onSelectionChange(selectedServices.filter((s) => s.serviceId !== service.id))
    } else {
      onSelectionChange([
        ...selectedServices,
        {
          serviceId: service.id,
          quantity: 1,
          notes: "",
          price: service.price || 0,
        },
      ])
    }
  }

  const updateQuantity = (serviceId: string, quantity: number) => {
    if (quantity < 1) return
    onSelectionChange(
      selectedServices.map((s) =>
        s.serviceId === serviceId ? { ...s, quantity } : s
      )
    )
  }

  const updateNotes = (serviceId: string, notes: string) => {
    onSelectionChange(
      selectedServices.map((s) =>
        s.serviceId === serviceId ? { ...s, notes } : s
      )
    )
  }

  if (activeServices.length === 0) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" style={{ color: primaryColor }} />
          Adicionar Experiencias
        </CardTitle>
        <p className="text-sm text-gray-500">
          Torne sua estadia ainda mais especial
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {activeServices.map((service) => {
          const selected = isSelected(service.id)
          const selectedData = getSelectedService(service.id)

          return (
            <div
              key={service.id}
              className={`rounded-lg border p-4 transition-colors ${
                selected ? "border-2" : "border-gray-200"
              }`}
              style={selected ? { borderColor: primaryColor } : undefined}
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  id={`service-${service.id}`}
                  checked={selected}
                  onCheckedChange={() => toggleService(service)}
                  style={
                    selected
                      ? {
                          backgroundColor: primaryColor,
                          borderColor: primaryColor,
                        }
                      : undefined
                  }
                />
                <div className="flex-1 min-w-0">
                  <Label
                    htmlFor={`service-${service.id}`}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    {service.image ? (
                      <img
                        src={service.image}
                        alt={service.name}
                        className="w-8 h-8 rounded object-cover"
                      />
                    ) : (
                      <span className="text-xl">{service.icon || "✨"}</span>
                    )}
                    <span className="font-medium text-gray-900">
                      {service.name}
                    </span>
                  </Label>
                  {service.description && (
                    <p className="text-sm text-gray-500 mt-1 ml-8">
                      {service.description}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  {service.price ? (
                    <span className="font-semibold" style={{ color: primaryColor }}>
                      {formatCurrency(service.price)}
                    </span>
                  ) : (
                    <span className="text-sm text-gray-500">-</span>
                  )}
                </div>
              </div>

              {/* Quantity and Notes when selected */}
              {selected && selectedData && (
                <div className="mt-4 ml-8 space-y-3">
                  {/* Quantity selector */}
                  <div className="flex items-center gap-3">
                    <Label className="text-sm text-gray-600">Quantidade:</Label>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() =>
                          updateQuantity(service.id, selectedData.quantity - 1)
                        }
                        disabled={selectedData.quantity <= 1}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center font-medium">
                        {selectedData.quantity}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() =>
                          updateQuantity(service.id, selectedData.quantity + 1)
                        }
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    {selectedData.quantity > 1 && service.price && (
                      <span className="text-sm text-gray-500">
                        = {formatCurrency(service.price * selectedData.quantity)}
                      </span>
                    )}
                  </div>

                  {/* Notes */}
                  <div>
                    <button
                      type="button"
                      className="text-sm hover:underline"
                      style={{ color: primaryColor }}
                      onClick={() =>
                        setExpandedNotes(
                          expandedNotes === service.id ? null : service.id
                        )
                      }
                    >
                      {expandedNotes === service.id
                        ? "Ocultar observacoes"
                        : "Adicionar observacoes"}
                    </button>
                    {expandedNotes === service.id && (
                      <Textarea
                        placeholder="Ex: Sem lactose, horario especifico..."
                        value={selectedData.notes}
                        onChange={(e) => updateNotes(service.id, e.target.value)}
                        className="mt-2"
                        rows={2}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          )
        })}

        {/* Quote services info */}
        {services.filter((s) => s.priceType === "quote").length > 0 && (
          <p className="text-sm text-gray-500 italic pt-2 border-t">
            Outros servicos disponiveis sob consulta. Entre em contato apos a
            reserva via WhatsApp.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
