import { HeartHandshake, Home, Mountain, Sparkles } from "lucide-react"
import { useInView } from "@/hooks/useInView"
import { cn } from "@/lib/utils"

interface WhyChooseUsProps {
  primaryColor: string
}

const differentiators = [
  {
    icon: Mountain,
    title: "Localização Privilegiada",
    description:
      "Nossas cabanas estão situadas em meio à natureza, cercadas por paisagens deslumbrantes e tranquilidade absoluta.",
  },
  {
    icon: Home,
    title: "Conforto e Aconchego",
    description:
      "Ambientes cuidadosamente preparados para o seu descanso, com todo o conforto que você merece.",
  },
  {
    icon: Sparkles,
    title: "Experiências Únicas",
    description:
      "Trilhas, fogueiras, noites estreladas e momentos inesquecíveis para criar memórias especiais.",
  },
  {
    icon: HeartHandshake,
    title: "Atendimento Personalizado",
    description:
      "Equipe dedicada ao seu bem-estar, pronta para tornar sua estadia ainda mais especial.",
  },
]

export function WhyChooseUs({ primaryColor }: WhyChooseUsProps) {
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
            Por que escolher nossas cabanas?
          </h2>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Oferecemos mais do que hospedagem - proporcionamos experiências
            autênticas de conexão com a natureza.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {differentiators.map((item, index) => {
            const Icon = item.icon
            return (
              <div
                key={index}
                className={cn(
                  "group text-center p-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/15 hover:border-white/25 transition-all duration-500",
                  isInView
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-8"
                )}
                style={{
                  transitionDelay: isInView ? `${index * 100}ms` : "0ms",
                }}
              >
                {/* Icon */}
                <div
                  className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 transition-transform duration-300 group-hover:scale-110 backdrop-blur-sm"
                  style={{ backgroundColor: `${primaryColor}20` }}
                >
                  <Icon className="h-8 w-8" style={{ color: primaryColor }} />
                </div>

                {/* Title */}
                <h3
                  className="text-lg font-semibold text-white mb-3"
                  style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                >
                  {item.title}
                </h3>

                {/* Description */}
                <p className="text-sm text-white/60 leading-relaxed">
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
