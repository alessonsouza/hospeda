import { useCallback, useEffect, useState } from "react"
import useEmblaCarousel from "embla-carousel-react"
import Autoplay from "embla-carousel-autoplay"
import Fade from "embla-carousel-fade"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { SearchWidget } from "./SearchWidget"

interface PropertyImage {
  url: string
  alt: string | null
}

interface Property {
  propertyImages: PropertyImage[]
}

interface HeroSectionProps {
  tenantName: string
  primaryColor: string
  properties: Property[]
  title?: string
  subtitle?: string
  onSearch: (params: { checkIn: Date | undefined; checkOut: Date | undefined; guests: number }) => void
}

export function HeroSection({
  tenantName,
  primaryColor,
  properties,
  title = "Descubra o Refúgio Perfeito",
  subtitle = "Cabanas aconchegantes em meio à natureza, onde cada momento se transforma em uma lembrança inesquecível",
  onSearch,
}: HeroSectionProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)

  // Collect all cover images from properties
  const images = properties
    .flatMap((p) => p.propertyImages)
    .filter((img) => img.url)
    .slice(0, 5) // Limit to 5 images

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, duration: 30 },
    [
      Autoplay({ delay: 5000, stopOnInteraction: false }),
      Fade(),
    ]
  )

  const onSelect = useCallback(() => {
    if (!emblaApi) return
    setSelectedIndex(emblaApi.selectedScrollSnap())
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    onSelect()
    emblaApi.on("select", onSelect)
    return () => {
      emblaApi.off("select", onSelect)
    }
  }, [emblaApi, onSelect])

  const scrollToProperties = () => {
    const element = document.getElementById("cabanas")
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
    }
  }

  // Fallback image if no property images
  const fallbackImage = "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=1920&h=1080&fit=crop"

  return (
    <section className="relative h-screen w-full overflow-hidden">
      {/* Carousel Container */}
      {images.length > 0 ? (
        <div className="h-full" ref={emblaRef}>
          <div className="flex h-full">
            {images.map((image, index) => (
              <div
                key={index}
                className="relative h-full min-w-0 flex-[0_0_100%]"
              >
                {/* Image with Ken Burns effect */}
                <div
                  className={cn(
                    "absolute inset-0 bg-cover bg-center transition-transform duration-[8000ms] ease-linear",
                    selectedIndex === index ? "scale-110" : "scale-100"
                  )}
                  style={{
                    backgroundImage: `url(${image.url})`,
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${fallbackImage})` }}
        />
      )}

      {/* Gradient Overlay - Earthy tones */}
      <div className="absolute inset-0 bg-gradient-to-b from-cabin-brown-900/40 via-cabin-brown-800/30 to-cabin-brown-900/70 pointer-events-none" />

      {/* Content Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white px-4 pt-20 pb-32 z-20">
        <div className="max-w-4xl w-full space-y-6 text-center">
          {/* Tenant Name Badge - Glass */}
          <div
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/15 backdrop-blur-lg shadow-lg"
            style={{ borderWidth: '1px', borderColor: `${primaryColor}60` }}
          >
            <span className="text-sm font-medium tracking-wider text-white uppercase">
              {tenantName}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight leading-tight">
            <span className="block" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
              {title}
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl lg:text-2xl font-light text-white/90 max-w-2xl mx-auto leading-relaxed">
            {subtitle}
          </p>

          {/* Search Widget */}
          <div className="pt-4 relative z-30">
            <SearchWidget
              primaryColor={primaryColor}
              onSearch={onSearch}
            />
          </div>
        </div>
      </div>

      {/* Dots Indicators - Glass */}
      {images.length > 1 && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 flex gap-2 z-10 bg-white/10 backdrop-blur-md rounded-full px-3 py-2 border border-white/15">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => emblaApi?.scrollTo(index)}
              className={cn(
                "w-2 h-2 rounded-full transition-all duration-300",
                selectedIndex === index
                  ? "bg-white w-6"
                  : "bg-white/40 hover:bg-white/60"
              )}
              aria-label={`Ir para imagem ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Scroll Indicator */}
      <button
        onClick={scrollToProperties}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/80 hover:text-white transition-all cursor-pointer group z-30"
      >
        <span className="text-sm font-medium tracking-wide">Explorar cabanas</span>
        <ChevronDown className="h-5 w-5 animate-bounce" />
      </button>
    </section>
  )
}
