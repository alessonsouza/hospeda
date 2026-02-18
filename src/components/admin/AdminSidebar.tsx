import { Link, useLocation } from "@tanstack/react-router"
import {
  LayoutDashboard,
  CalendarDays,
  CalendarRange,
  Home,
  Settings,
  LogOut,
  Menu,
  X,
  Sparkles,
  Users,
} from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface AdminSidebarProps {
  tenantName: string
  tenantSlug: string
  userRole?: string
}

const navItems = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    roles: ["owner", "staff", "admin"],
  },
  {
    label: "Reservas",
    href: "/admin/bookings",
    icon: CalendarDays,
    roles: ["owner", "staff", "admin"],
  },
  {
    label: "Calendario",
    href: "/admin/bookings/calendar",
    icon: CalendarRange,
    roles: ["owner", "staff", "admin"],
  },
  {
    label: "Propriedades",
    href: "/admin/properties",
    icon: Home,
    roles: ["owner", "staff", "admin"],
  },
  {
    label: "Servicos Extras",
    href: "/admin/services",
    icon: Sparkles,
    roles: ["owner", "admin"],
  },
  {
    label: "Usuarios",
    href: "/admin/users",
    icon: Users,
    roles: ["owner"],
  },
  {
    label: "Configuracoes",
    href: "/admin/settings",
    icon: Settings,
    roles: ["owner", "admin"],
  },
]

export function AdminSidebar({ tenantName, tenantSlug, userRole = "staff" }: AdminSidebarProps) {
  const location = useLocation()
  const pathname = location.pathname
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Filter nav items based on user role
  const filteredNavItems = navItems.filter((item) => item.roles.includes(userRole))

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="glass"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        {isMobileMenuOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <Menu className="h-6 w-6" />
        )}
      </Button>

      {/* Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-40 h-screen w-64 bg-white/10 backdrop-blur-xl text-white transition-transform lg:translate-x-0 border-r border-white/10",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center border-b border-white/10 px-6">
            <Link to="/admin" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/80 backdrop-blur-sm">
                <Home className="h-4 w-4 text-white" />
              </div>
              <span className="font-semibold truncate text-white">{tenantName}</span>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 px-3 py-4">
            {filteredNavItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/admin" && pathname.startsWith(item.href))

              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all",
                    isActive
                      ? "bg-white/20 text-white border border-white/20"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </Link>
              )
            })}
          </nav>

          {/* Footer */}
          <div className="border-t border-white/10 p-4">
            <Link
              to="/"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white transition-all"
            >
              <LogOut className="h-5 w-5" />
              Ver site
            </Link>
          </div>
        </div>
      </aside>
    </>
  )
}
