import {
  Bath,
  Car,
  ChefHat,
  Flame,
  Mountain,
  Tv,
  Wifi,
  Wind,
} from "lucide-react"
import { useInView } from "@/hooks/useInView"
import { cn } from "@/lib/utils"

interface AmenitiesShowcaseProps {
  primaryColor: string
}

const amenities = [
  { icon: Wifi, name: "Wi-Fi", description: "Internet de alta velocidade" },
  { icon: Flame, name: "Lareira", description: "Aquecimento aconchegante" },
  { icon: ChefHat, name: "Cozinha", description: "Cozinha totalmente equipada" },
  { icon: Mountain, name: "Vista", description: "Vista para as montanhas" },
  { icon: Car, name: "Estacionamento", description: "Vaga privativa" },
  { icon: Bath, name: "Banheira", description: "Relaxamento garantido" },
  { icon: Tv, name: "Smart TV", description: "Entretenimento completo" },
  { icon: Wind, name: "Ar Condicionado", description: "Clima sempre agradável" },
]

export function AmenitiesShowcase({ primaryColor }: AmenitiesShowcaseProps) {
  const { ref, isInView } = useInView({ threshold: 0.1 })

  return (
    <section
      ref={ref as React.RefObject<HTMLElement>}
      className="py-20"
    >
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div
          className={cn(
            "text-center mb-16 transition-all duration-700",
            isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          )}
        >
          <h2
            className="cabin-heading-lg text-white mb-4"
            style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
          >
            Comodidades que fazem a diferença
          </h2>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Tudo pensado para proporcionar o máximo de conforto durante sua
            estadia.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {amenities.map((item, index) => {
            const Icon = item.icon
            return (
              <div
                key={index}
                className={cn(
                  "group flex flex-col items-center text-center p-5 rounded-xl bg-white/8 backdrop-blur-md border border-white/10 hover:bg-white/15 hover:border-white/20 transition-all duration-300",
                  isInView
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-8"
                )}
                style={{
                  transitionDelay: isInView ? `${index * 50}ms` : "0ms",
                }}
              >
                {/* Icon */}
                <div
                  className="flex items-center justify-center w-12 h-12 rounded-full mb-4 transition-transform duration-300 group-hover:scale-110 backdrop-blur-sm"
                  style={{ backgroundColor: `${primaryColor}15` }}
                >
                  <Icon className="h-6 w-6" style={{ color: primaryColor }} />
                </div>

                {/* Name */}
                <h3 className="text-sm font-semibold text-white mb-1">
                  {item.name}
                </h3>

                {/* Description */}
                <p className="text-xs text-white/50">
                  {item.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
