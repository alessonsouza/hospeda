import { createFileRoute } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { resolveTenant } from "@/lib/tenant"
import { MarketingPage } from "@/components/marketing/MarketingPage"
import { TenantHomePage, getTenantPageData } from "@/components/tenant/TenantHomePage"

const getHomeData = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    const tenant = await resolveTenant(request)
    if (!tenant) {
      return { type: "marketing" as const }
    }
    const tenantData = await getTenantPageData({ data: { slug: tenant.slug } })
    return { type: "tenant" as const, data: tenantData }
  }
)

export const Route = createFileRoute("/")({
  loader: async () => {
    return getHomeData()
  },
  component: HomePage,
})

function HomePage() {
  const result = Route.useLoaderData()

  if (result.type === "tenant" && result.data) {
    return <TenantHomePage data={result.data} />
  }

  return <MarketingPage />
}
