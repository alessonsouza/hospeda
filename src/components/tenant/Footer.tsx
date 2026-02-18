import { Facebook, Instagram, Mail, MapPin, Phone } from "lucide-react"
import { Link } from "@tanstack/react-router"

interface FooterProps {
  tenant: {
    name: string
    logo: string | null
    primaryColor: string
    ownerEmail: string
    ownerPhone: string | null
  }
}

export function Footer({ tenant }: FooterProps) {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-cabin-brown-900/80 backdrop-blur-xl text-white border-t border-white/10">
      {/* Main Footer */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            {tenant.logo ? (
              <img
                src={tenant.logo}
                alt={tenant.name}
                className="h-12 w-auto mb-4 brightness-0 invert"
              />
            ) : (
              <h3
                className="text-2xl font-bold mb-4 text-white"
                style={{
                  fontFamily: "Georgia, 'Times New Roman', serif",
                }}
              >
                {tenant.name}
              </h3>
            )}
            <p className="text-white/60 text-sm leading-relaxed">
              Cabanas aconchegantes em meio à natureza, onde cada momento se
              transforma em uma lembrança inesquecível.
            </p>
          </div>

          {/* Links Column */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">
              Links Rápidos
            </h4>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/"
                  className="text-white/60 hover:text-white transition-colors text-sm"
                >
                  Nossas Cabanas
                </Link>
              </li>
              <li>
                <a
                  href="#sobre"
                  className="text-white/60 hover:text-white transition-colors text-sm"
                >
                  Sobre Nós
                </a>
              </li>
              <li>
                <a
                  href="#comodidades"
                  className="text-white/60 hover:text-white transition-colors text-sm"
                >
                  Comodidades
                </a>
              </li>
              <li>
                <a
                  href="#contato"
                  className="text-white/60 hover:text-white transition-colors text-sm"
                >
                  Contato
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">Contato</h4>
            <ul className="space-y-4">
              {tenant.ownerPhone && (
                <li>
                  <a
                    href={`tel:${tenant.ownerPhone}`}
                    className="flex items-center gap-3 text-white/60 hover:text-white transition-colors text-sm group"
                  >
                    <div className="p-2 rounded-full bg-white/10 backdrop-blur-sm transition-colors group-hover:bg-white/20">
                      <Phone className="h-4 w-4 text-white/80" />
                    </div>
                    <span>{tenant.ownerPhone}</span>
                  </a>
                </li>
              )}
              <li>
                <a
                  href={`mailto:${tenant.ownerEmail}`}
                  className="flex items-center gap-3 text-white/60 hover:text-white transition-colors text-sm group"
                >
                  <div className="p-2 rounded-full bg-white/10 backdrop-blur-sm transition-colors group-hover:bg-white/20">
                    <Mail className="h-4 w-4 text-white/80" />
                  </div>
                  <span>{tenant.ownerEmail}</span>
                </a>
              </li>
              <li>
                <div className="flex items-center gap-3 text-white/60 text-sm">
                  <div className="p-2 rounded-full bg-white/10 backdrop-blur-sm">
                    <MapPin className="h-4 w-4 text-white/80" />
                  </div>
                  <span>Serra da Mantiqueira, SP</span>
                </div>
              </li>
            </ul>
          </div>

          {/* Social Column */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">
              Redes Sociais
            </h4>
            <div className="flex items-center gap-4">
              <a
                href="#"
                className="p-3 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all hover:scale-110"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5 text-white/80" />
              </a>
              <a
                href="#"
                className="p-3 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all hover:scale-110"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5 text-white/80" />
              </a>
              {tenant.ownerPhone && (
                <a
                  href={`https://wa.me/${tenant.ownerPhone.replace(/\D/g, "")}`}
                  className="p-3 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all hover:scale-110"
                  aria-label="WhatsApp"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg
                    className="h-5 w-5 text-white/80"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                </a>
              )}
            </div>
            <p className="mt-6 text-xs text-white/40">
              Siga-nos para novidades e promoções exclusivas!
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Bar - Glass */}
      <div className="border-t border-white/10 bg-white/5">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-white/50">
            <p>
              © {currentYear} {tenant.name}. Todos os direitos reservados.
            </p>
            <p>
              Desenvolvido com{" "}
              <a
                href="https://hospeda.app"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/70 hover:text-white transition-colors"
              >
                Hospeda
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
