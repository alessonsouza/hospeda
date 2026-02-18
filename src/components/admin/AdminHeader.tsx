import { Link, useNavigate } from "@tanstack/react-router"
import { signOut } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { User, LogOut, Settings } from "lucide-react"

interface AdminHeaderProps {
  user: {
    name?: string | null
    email?: string | null
    image?: string | null
  }
}

export function AdminHeader({ user }: AdminHeaderProps) {
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate({ to: "/login" })
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-end border-b border-white/10 bg-white/5 backdrop-blur-xl px-4 lg:px-8">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="glass" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/30 backdrop-blur-sm">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name || "User"}
                  className="h-8 w-8 rounded-full"
                />
              ) : (
                <User className="h-4 w-4 text-emerald-400" />
              )}
            </div>
            <span className="hidden sm:inline-block text-sm font-medium text-white">
              {user.name || user.email}
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 bg-white/10 backdrop-blur-xl border-white/20 text-white">
          <div className="px-2 py-1.5">
            <p className="text-sm font-medium text-white">{user.name}</p>
            <p className="text-xs text-white/60">{user.email}</p>
          </div>
          <DropdownMenuSeparator className="bg-white/10" />
          <DropdownMenuItem asChild className="text-white/80 hover:text-white focus:bg-white/10 focus:text-white">
            <Link to="/admin/settings" className="flex items-center">
              <Settings className="mr-2 h-4 w-4" />
              Configuracoes
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-white/10" />
          <DropdownMenuItem
            onClick={handleSignOut}
            className="text-red-400 focus:text-red-300 focus:bg-red-500/10"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sair
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
