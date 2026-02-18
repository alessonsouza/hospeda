import { useCallback, useEffect, useState } from "react"
import useEmblaCarousel from "embla-carousel-react"
import Autoplay from "embla-carousel-autoplay"
import Fade from "embla-carousel-fade"
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface HeroCarouselProps {
  images: { url: string; alt: string }[]
  title: string
  subtitle?: string
  location: string
  primaryColor: string
  onReserveClick: () => void
}

export function HeroCarousel({
  images,
  title,
  subtitle,
  location,
  primaryColor,
  onReserveClick,
}: HeroCarouselProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, duration: 30 },
    [
      Autoplay({ delay: 6000, stopOnInteraction: false }),
      Fade(),
    ]
  )

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev()
  }, [emblaApi])

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext()
  }, [emblaApi])

  const scrollTo = useCallback(
    (index: number) => {
      if (emblaApi) emblaApi.scrollTo(index)
    },
    [emblaApi]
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

  if (!images.length) return null

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Carousel Container */}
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

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/30 pointer-events-none" />

      {/* Content Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center px-4">
        <div className="max-w-4xl space-y-6">
          {/* Location */}
          <div className="flex items-center justify-center gap-2 text-white/90">
            <MapPin className="h-5 w-5" />
            <span className="text-lg md:text-xl font-light tracking-wide">
              {location}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight">
            {title}
          </h1>

          {/* Subtitle */}
          {subtitle && (
            <p className="text-lg md:text-xl lg:text-2xl font-light text-white/90 max-w-2xl mx-auto">
              {subtitle}
            </p>
          )}

          {/* CTA Button */}
          <div className="pt-4">
            <Button
              size="lg"
              onClick={onReserveClick}
              className="text-lg px-8 py-6 rounded-full font-semibold shadow-2xl hover:scale-105 transition-transform"
              style={{ backgroundColor: primaryColor }}
            >
              Reservar Agora
            </Button>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      {images.length > 1 && (
        <>
          <button
            onClick={scrollPrev}
            className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 backdrop-blur-sm text-white opacity-0 hover:opacity-100 hover:bg-white/20 transition-all duration-300 group"
            aria-label="Imagem anterior"
          >
            <ChevronLeft className="h-8 w-8 group-hover:scale-110 transition-transform" />
          </button>
          <button
            onClick={scrollNext}
            className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 backdrop-blur-sm text-white opacity-0 hover:opacity-100 hover:bg-white/20 transition-all duration-300 group"
            aria-label="Próxima imagem"
          >
            <ChevronRight className="h-8 w-8 group-hover:scale-110 transition-transform" />
          </button>
        </>
      )}

      {/* Dots Indicators */}
      {images.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => scrollTo(index)}
              className={cn(
                "w-2.5 h-2.5 rounded-full transition-all duration-300",
                selectedIndex === index
                  ? "bg-white w-8"
                  : "bg-white/50 hover:bg-white/80"
              )}
              aria-label={`Ir para imagem ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Scroll Indicator */}
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 rounded-full border-2 border-white/50 flex items-start justify-center p-2">
          <div className="w-1 h-2 bg-white/80 rounded-full animate-pulse" />
        </div>
      </div>
    </div>
  )
}
