import { createFileRoute } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { db, tenant } from "@/db"
import { eq } from "drizzle-orm"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SettingsGeneralForm } from "@/components/admin/SettingsGeneralForm"
import { SettingsContactForm } from "@/components/admin/SettingsContactForm"
import { SettingsPaymentForm } from "@/components/admin/SettingsPaymentForm"

const getSettingsData = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    const tenantFromRequest = await resolveTenantOrFallback(request)

    const fullTenant = await db.query.tenant.findFirst({
      where: eq(tenant.id, tenantFromRequest.id),
    })

    if (!fullTenant) {
      throw new Error("Tenant not found")
    }

    return {
      tenant: fullTenant,
    }
  }
)

export const Route = createFileRoute("/admin/settings")({
  loader: async () => getSettingsData(),
  component: SettingsPage,
})

function SettingsPage() {
  const { tenant } = Route.useLoaderData()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Configuracoes</h1>
        <p className="text-white/60 mt-1">Gerencie as configuracoes do seu negocio</p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="bg-white/10 border-white/15">
          <TabsTrigger value="general" className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/70">Geral</TabsTrigger>
          <TabsTrigger value="contact" className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/70">Contato</TabsTrigger>
          <TabsTrigger value="payment" className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/70">Pagamento</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <SettingsGeneralForm
            tenant={{
              id: tenant.id,
              name: tenant.name,
              logo: tenant.logo,
              primaryColor: tenant.primaryColor,
            }}
          />
        </TabsContent>

        <TabsContent value="contact">
          <SettingsContactForm
            tenant={{
              id: tenant.id,
              ownerName: tenant.ownerName,
              ownerEmail: tenant.ownerEmail,
              ownerPhone: tenant.ownerPhone,
            }}
          />
        </TabsContent>

        <TabsContent value="payment">
          <SettingsPaymentForm
            tenant={{
              id: tenant.id,
              pixKey: tenant.pixKey,
              pixKeyType: tenant.pixKeyType,
            }}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
