import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface ExtraServiceCardProps {
  icon: string
  image?: string | null
  name: string
  description?: string
  price: number | null
  priceType: string
  onClick: () => void
  primaryColor: string
}

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100)
}

export function ExtraServiceCard({
  icon,
  image,
  name,
  description,
  price,
  priceType,
  onClick,
  primaryColor,
}: ExtraServiceCardProps) {
  return (
    <Card
      className="group cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
      onClick={onClick}
    >
      <CardContent className="p-6 text-center">
        {/* Icon or Image */}
        {image ? (
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl overflow-hidden transition-transform duration-300 group-hover:scale-110">
            <img
              src={image}
              alt={name}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div
            className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center text-3xl transition-transform duration-300 group-hover:scale-110"
            style={{ backgroundColor: `${primaryColor}15` }}
          >
            {icon || "✨"}
          </div>
        )}

        {/* Name */}
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
          {name}
        </h3>

        {/* Description (truncated) */}
        {description && (
          <p className="text-sm text-gray-500 mb-4 line-clamp-2">
            {description}
          </p>
        )}

        {/* Price */}
        <div className="mt-auto">
          {priceType === "quote" ? (
            <span className="text-sm text-gray-500 italic">Sob consulta</span>
          ) : price ? (
            <span
              className="text-lg font-bold"
              style={{ color: primaryColor }}
            >
              {formatCurrency(price)}
            </span>
          ) : (
            <span className="text-sm text-gray-500">-</span>
          )}
        </div>

        {/* View more button */}
        <div
          className="mt-4 text-sm font-medium transition-colors"
          style={{ color: primaryColor }}
        >
          Ver mais →
        </div>
      </CardContent>
    </Card>
  )
}
