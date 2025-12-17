import { createFileRoute } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { NewPropertyForm } from "@/components/admin/NewPropertyForm"

const getTenantId = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    const tenant = await resolveTenantOrFallback(request)
    return { tenantId: tenant.id, tenantSlug: tenant.slug }
  }
)

export const Route = createFileRoute("/admin/properties/new")({
  loader: async () => getTenantId(),
  component: NewPropertyPage,
})

function NewPropertyPage() {
  const { tenantId, tenantSlug } = Route.useLoaderData()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Nova Propriedade</h1>
        <p className="text-gray-500 mt-1">Cadastre uma nova propriedade</p>
      </div>

      <div className="max-w-2xl">
        <NewPropertyForm tenantId={tenantId} tenantSlug={tenantSlug} />
      </div>
    </div>
  )
}
