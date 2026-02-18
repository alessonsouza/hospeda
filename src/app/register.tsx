import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { auth } from "@/lib/auth"

const checkAuth = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    // Check if user is already logged in
    const session = await auth.api.getSession({ headers: request.headers })
    if (session?.user) {
      throw redirect({ to: "/admin" })
    }
    return {}
  }
)

export const Route = createFileRoute("/register")({
  loader: async () => {
    return checkAuth()
  },
  component: RegisterLayout,
})

function RegisterLayout() {
  return <Outlet />
}
