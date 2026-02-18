import { createFileRoute, Link, redirect } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { resolveTenant, getTenantBySlug } from "@/lib/tenant"
import { auth } from "@/lib/auth"
import { LoginForm } from "@/components/auth/LoginForm"

const getLoginData = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    // Check if user is already logged in
    const session = await auth.api.getSession({ headers: request.headers })
    if (session?.user) {
      throw redirect({ to: "/admin" })
    }

    // Get tenant info
    const tenant = await resolveTenant(request)

    return {
      tenant: tenant
        ? {
            name: tenant.name,
            primaryColor: tenant.primaryColor,
          }
        : null,
    }
  }
)

export const Route = createFileRoute("/login")({
  loader: async () => {
    return getLoginData()
  },
  component: LoginPage,
})

function LoginPage() {
  const { tenant } = Route.useLoaderData()

  return (
    <div className="min-h-screen flex items-center justify-center glass-page-bg px-4">
      <div className="w-full max-w-md">
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/15 p-8">
          <div className="text-center mb-8">
            <h1
              className="text-2xl font-bold text-white"
            >
              {tenant?.name || "Hospeda"}
            </h1>
            <p className="text-white/60 mt-2">Entre na sua conta</p>
          </div>

          <LoginForm primaryColor={tenant?.primaryColor} />

          <div className="mt-6 text-center text-sm">
            <span className="text-white/60">Nao tem uma conta? </span>
            <Link
              to="/register"
              className="text-emerald-400 hover:text-emerald-300 font-medium"
            >
              Cadastre-se
            </Link>
          </div>

          <div className="mt-4 text-center">
            <Link
              to="/"
              className="text-sm text-white/50 hover:text-white/70"
            >
              Voltar para o site
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
