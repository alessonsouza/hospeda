import { Link } from "@tanstack/react-router"
import { Bath, BedDouble, MapPin, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface PropertyCardProps {
  property: {
    id: string
    slug: string
    name: string
    city: string
    state: string
    basePrice: number
    coverImage: string | null
    shortDescription: string | null
    maxGuests?: number
    bedrooms?: number
    bathrooms?: number
  }
  primaryColor: string
  className?: string
}

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100)
}

export function PropertyCard({ property, primaryColor, className }: PropertyCardProps) {
  return (
    <div
      className={cn(
        "group bg-white/10 backdrop-blur-lg rounded-3xl overflow-hidden border border-white/15 shadow-xl hover:bg-white/15 hover:border-white/25 transition-all duration-300 hover:-translate-y-2",
        className
      )}
    >
      {/* Image Container */}
      <div className="aspect-[4/3] relative overflow-hidden">
        {property.coverImage ? (
          <img
            src={property.coverImage}
            alt={property.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-white/5 flex items-center justify-center">
            <span className="text-white/40 text-lg">Sem imagem</span>
          </div>
        )}

        {/* Price Badge - Glass */}
        <div className="absolute bottom-4 left-4">
          <div className="bg-white/20 backdrop-blur-lg rounded-xl px-3 py-2 border border-white/20">
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-white">
                {formatCurrency(property.basePrice)}
              </span>
              <span className="text-xs text-white/70">/noite</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 space-y-4">
        {/* Name */}
        <h3
          className="text-xl font-semibold text-white group-hover:text-white/90 transition-colors line-clamp-1"
          style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
        >
          {property.name}
        </h3>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-white/60">
          <MapPin className="h-4 w-4 shrink-0" />
          <span className="text-sm">
            {property.city}, {property.state}
          </span>
        </div>

        {/* Features */}
        <div className="flex items-center gap-4 py-3 border-y border-white/10">
          {property.bedrooms !== undefined && (
            <div className="flex items-center gap-1.5 text-white/70">
              <BedDouble className="h-4 w-4" />
              <span className="text-sm">{property.bedrooms}</span>
            </div>
          )}
          {property.bathrooms !== undefined && (
            <div className="flex items-center gap-1.5 text-white/70">
              <Bath className="h-4 w-4" />
              <span className="text-sm">{property.bathrooms}</span>
            </div>
          )}
          {property.maxGuests !== undefined && (
            <div className="flex items-center gap-1.5 text-white/70">
              <Users className="h-4 w-4" />
              <span className="text-sm">{property.maxGuests}</span>
            </div>
          )}
        </div>

        {/* CTA Button */}
        <Link to="/property/$slug" params={{ slug: property.slug }} className="block">
          <Button
            className="w-full font-semibold text-white border border-white/20 hover:brightness-110 transition-all backdrop-blur-sm"
            style={{ backgroundColor: primaryColor }}
          >
            Ver Detalhes
          </Button>
        </Link>
      </div>
    </div>
  )
}
