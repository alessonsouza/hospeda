import { Quote, Star } from "lucide-react"
import { useInView } from "@/hooks/useInView"
import { cn } from "@/lib/utils"

interface TestimonialsProps {
  primaryColor: string
}

const testimonials = [
  {
    id: "1",
    name: "Maria Silva",
    location: "São Paulo, SP",
    rating: 5,
    text: "Uma experiência incrível! A cabana era exatamente como nas fotos, super aconchegante e limpa. A vista para as montanhas é de tirar o fôlego. Com certeza voltaremos!",
    date: "Novembro 2024",
  },
  {
    id: "2",
    name: "João Santos",
    location: "Rio de Janeiro, RJ",
    rating: 5,
    text: "Lugar perfeito para desconectar. Ficamos 4 dias e foi uma renovação completa. O atendimento foi impecável, nos ajudaram com tudo que precisamos.",
    date: "Outubro 2024",
  },
  {
    id: "3",
    name: "Ana Costa",
    location: "Belo Horizonte, MG",
    rating: 5,
    text: "Comemoramos nosso aniversário de casamento aqui e foi mágico! A lareira, o silêncio da natureza, tudo contribuiu para dias inesquecíveis.",
    date: "Setembro 2024",
  },
]

export function Testimonials({ primaryColor }: TestimonialsProps) {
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
            O que nossos hóspedes dizem
          </h2>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Histórias reais de quem viveu momentos especiais conosco.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={testimonial.id}
              className={cn(
                "relative bg-white/12 backdrop-blur-lg rounded-2xl p-8 border border-white/15 hover:bg-white/18 hover:border-white/25 transition-all duration-500",
                isInView
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-8"
              )}
              style={{
                transitionDelay: isInView ? `${index * 100}ms` : "0ms",
              }}
            >
              {/* Quote Icon - Glass */}
              <div
                className="absolute -top-4 left-8 p-3 rounded-full backdrop-blur-md border border-white/25"
                style={{ backgroundColor: `${primaryColor}30` }}
              >
                <Quote className="h-5 w-5" style={{ color: primaryColor }} />
              </div>

              {/* Rating */}
              <div className="flex items-center gap-1 mb-4 mt-2">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-4 w-4"
                    style={{ color: primaryColor, fill: primaryColor }}
                  />
                ))}
              </div>

              {/* Text */}
              <p className="text-white/75 leading-relaxed mb-6 italic">
                "{testimonial.text}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-4">
                {/* Avatar - Glass */}
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold bg-white/15 backdrop-blur-sm border border-white/20">
                  {testimonial.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div>
                  <p className="font-semibold text-white">
                    {testimonial.name}
                  </p>
                  <p className="text-sm text-white/50">
                    {testimonial.location} • {testimonial.date}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
