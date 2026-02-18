import { useState } from "react"
import { ExtraServiceCard } from "./ExtraServiceCard"
import { ExtraServiceModal } from "./ExtraServiceModal"
import { Sparkles } from "lucide-react"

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

interface ExtraServicesProps {
  services: ExtraService[]
  primaryColor: string
  onAddToBooking?: (service: ExtraService) => void
}

export function ExtraServices({
  services,
  primaryColor,
  onAddToBooking,
}: ExtraServicesProps) {
  const [selectedService, setSelectedService] = useState<ExtraService | null>(null)

  if (services.length === 0) return null

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="h-6 w-6" style={{ color: primaryColor }} />
            <h2 className="text-3xl font-bold text-gray-900">
              Experiencias Exclusivas
            </h2>
            <Sparkles className="h-6 w-6" style={{ color: primaryColor }} />
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Torne sua estadia ainda mais especial com nossos servicos exclusivos
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 max-w-6xl mx-auto">
          {services.map((service) => (
            <ExtraServiceCard
              key={service.id}
              icon={service.icon || "✨"}
              image={service.image}
              name={service.name}
              description={service.description || undefined}
              price={service.price}
              priceType={service.priceType}
              onClick={() => setSelectedService(service)}
              primaryColor={primaryColor}
            />
          ))}
        </div>
      </div>

      {/* Service Detail Modal */}
      <ExtraServiceModal
        service={selectedService}
        isOpen={!!selectedService}
        onClose={() => setSelectedService(null)}
        onAddToBooking={onAddToBooking}
        primaryColor={primaryColor}
      />
    </section>
  )
}
