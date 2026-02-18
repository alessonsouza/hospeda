import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { auth } from "@/lib/auth"
import { resolveTenant } from "@/lib/tenant"
import { db, tenant, user } from "@/db"
import { eq } from "drizzle-orm"
import { AdminSidebar } from "@/components/admin/AdminSidebar"
import { AdminHeader } from "@/components/admin/AdminHeader"

const getAdminLayoutData = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    // Check authentication
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user) {
      throw redirect({ to: "/login" })
    }

    // Get user role from database
    const currentUser = await db.query.user.findFirst({
      where: eq(user.id, session.user.id),
    })

    const userRole = currentUser?.role || "guest"

    // Get tenant from request or user's tenantId
    let tenantResult = await resolveTenant(request)

    // If no tenant from request, try to get from user's tenantId
    if (!tenantResult && session.user.tenantId) {
      tenantResult = await db.query.tenant.findFirst({
        where: eq(tenant.id, session.user.tenantId),
      }) ?? null
    }

    // For development/demo: if still no tenant, get first tenant or create placeholder
    if (!tenantResult) {
      tenantResult = await db.query.tenant.findFirst() ?? null

      // If still no tenant exists, show error instead of redirect loop
      if (!tenantResult) {
        return {
          tenant: {
            name: "Demo",
            slug: "demo",
          },
          user: {
            name: session.user.name,
            email: session.user.email,
            image: session.user.image,
            role: userRole,
          },
          noTenant: true,
        }
      }
    }

    return {
      tenant: {
        name: tenantResult.name,
        slug: tenantResult.slug,
      },
      user: {
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
        role: userRole,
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
    <div className="min-h-screen glass-page-bg">
      <AdminSidebar tenantName={tenant.name} tenantSlug={tenant.slug} userRole={user.role} />
      <div className="lg:pl-64">
        <AdminHeader user={user} />
        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
