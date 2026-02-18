import { useState, useEffect } from "react"
import { Link } from "@tanstack/react-router"
import { Menu, Phone, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface TenantHeaderProps {
  tenant: {
    name: string
    logo: string | null
    primaryColor: string
    ownerPhone: string | null
  }
  variant?: "transparent" | "solid"
}

export function TenantHeader({ tenant, variant = "solid" }: TenantHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (variant !== "transparent") return

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [variant])

  const showSolidBg = variant === "solid" || isScrolled

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
    }
    setIsMobileMenuOpen(false)
  }

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        showSolidBg
          ? "bg-white/10 backdrop-blur-xl border-b border-white/10"
          : "bg-transparent"
      )}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            {tenant.logo ? (
              <img
                src={tenant.logo}
                alt={tenant.name}
                className="h-10 md:h-12 w-auto brightness-0 invert transition-all"
              />
            ) : (
              <span
                className="text-xl md:text-2xl font-bold text-white transition-colors"
                style={{
                  fontFamily: "Georgia, 'Times New Roman', serif",
                }}
              >
                {tenant.name}
              </span>
            )}
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <button
              onClick={() => scrollToSection("cabanas")}
              className="text-sm font-medium text-white/90 transition-colors hover:text-white"
            >
              Cabanas
            </button>
            <button
              onClick={() => scrollToSection("diferenciais")}
              className="text-sm font-medium text-white/90 transition-colors hover:text-white"
            >
              Por que nós
            </button>
            <button
              onClick={() => scrollToSection("comodidades")}
              className="text-sm font-medium text-white/90 transition-colors hover:text-white"
            >
              Comodidades
            </button>
            {tenant.ownerPhone && (
              <a
                href={`tel:${tenant.ownerPhone}`}
                className="flex items-center gap-2 text-sm font-medium text-white/90 transition-colors hover:text-white"
              >
                <Phone className="h-4 w-4" />
                <span>{tenant.ownerPhone}</span>
              </a>
            )}
            <Button
              onClick={() => scrollToSection("cabanas")}
              className="text-white font-semibold shadow-lg hover:shadow-xl transition-all backdrop-blur-sm border border-white/20 hover:brightness-110"
              style={{ backgroundColor: tenant.primaryColor }}
            >
              Reservar Agora
            </Button>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
            aria-label="Menu"
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu - Glass */}
      <div
        className={cn(
          "md:hidden absolute top-full left-0 right-0 bg-cabin-brown-900/90 backdrop-blur-xl border-t border-white/10 transition-all duration-300 overflow-hidden",
          isMobileMenuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <nav className="container mx-auto px-4 py-4 space-y-4">
          <button
            onClick={() => scrollToSection("cabanas")}
            className="block w-full text-left py-2 text-white/90 font-medium hover:text-white transition-colors"
          >
            Cabanas
          </button>
          <button
            onClick={() => scrollToSection("diferenciais")}
            className="block w-full text-left py-2 text-white/90 font-medium hover:text-white transition-colors"
          >
            Por que nós
          </button>
          <button
            onClick={() => scrollToSection("comodidades")}
            className="block w-full text-left py-2 text-white/90 font-medium hover:text-white transition-colors"
          >
            Comodidades
          </button>
          {tenant.ownerPhone && (
            <a
              href={`tel:${tenant.ownerPhone}`}
              className="flex items-center gap-2 py-2 text-white/90 font-medium hover:text-white transition-colors"
            >
              <Phone className="h-4 w-4" />
              <span>{tenant.ownerPhone}</span>
            </a>
          )}
          <Button
            onClick={() => scrollToSection("cabanas")}
            className="w-full text-white font-semibold backdrop-blur-sm border border-white/20 hover:brightness-110"
            style={{ backgroundColor: tenant.primaryColor }}
          >
            Reservar Agora
          </Button>
        </nav>
      </div>
    </header>
  )
}
