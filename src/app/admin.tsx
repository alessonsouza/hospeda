import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { auth } from "@/lib/auth"
import { resolveTenant } from "@/lib/tenant"
import { AdminSidebar } from "@/components/admin/AdminSidebar"
import { AdminHeader } from "@/components/admin/AdminHeader"

const getAdminLayoutData = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    // Check authentication
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user) {
      throw redirect({ to: "/login" })
    }

    // Get tenant from request or user's tenantId
    let tenant = await resolveTenant(request)

    // If no tenant from request, try to get from user's tenantId
    if (!tenant && session.user.tenantId) {
      const { prisma } = await import("@/lib/prisma")
      tenant = await prisma.tenant.findUnique({
        where: { id: session.user.tenantId },
      })
    }

    // For development/demo: if still no tenant, get first tenant or create placeholder
    if (!tenant) {
      const { prisma } = await import("@/lib/prisma")
      tenant = await prisma.tenant.findFirst()

      // If still no tenant exists, show error instead of redirect loop
      if (!tenant) {
        return {
          tenant: {
            name: "Demo",
            slug: "demo",
          },
          user: {
            name: session.user.name,
            email: session.user.email,
            image: session.user.image,
          },
          noTenant: true,
        }
      }
    }

    return {
      tenant: {
        name: tenant.name,
        slug: tenant.slug,
      },
      user: {
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
      },
      noTenant: false,
    }
  }
)

export const Route = createFileRoute("/admin")({
  loader: async () => {
    return getAdminLayoutData()
  },
  component: AdminLayout,
})

function AdminLayout() {
  const { tenant, user } = Route.useLoaderData()

  return (
    <div className="min-h-screen bg-gray-100">
      <AdminSidebar tenantName={tenant.name} tenantSlug={tenant.slug} />
      <div className="lg:pl-64">
        <AdminHeader user={user} />
        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
