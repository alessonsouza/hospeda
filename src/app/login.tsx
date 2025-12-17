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
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <h1
              className="text-2xl font-bold"
              style={{ color: tenant?.primaryColor || "#059669" }}
            >
              {tenant?.name || "Hospeda"}
            </h1>
            <p className="text-gray-500 mt-2">Entre na sua conta</p>
          </div>

          <LoginForm />

          <div className="mt-6 text-center text-sm">
            <span className="text-gray-500">Nao tem uma conta? </span>
            <Link
              to="/register"
              className="text-emerald-600 hover:text-emerald-700 font-medium"
            >
              Cadastre-se
            </Link>
          </div>

          <div className="mt-4 text-center">
            <Link
              to="/"
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Voltar para o site
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
