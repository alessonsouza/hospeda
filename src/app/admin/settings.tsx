import { createFileRoute } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { prisma } from "@/lib/prisma"
import { resolveTenantOrFallback } from "@/lib/tenant"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SettingsGeneralForm } from "@/components/admin/SettingsGeneralForm"
import { SettingsContactForm } from "@/components/admin/SettingsContactForm"
import { SettingsPaymentForm } from "@/components/admin/SettingsPaymentForm"

const getSettingsData = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    const tenant = await resolveTenantOrFallback(request)

    const fullTenant = await prisma.tenant.findUnique({
      where: { id: tenant.id },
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
        <h1 className="text-3xl font-bold text-gray-900">Configuracoes</h1>
        <p className="text-gray-500 mt-1">Gerencie as configuracoes do seu negocio</p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList>
          <TabsTrigger value="general">Geral</TabsTrigger>
          <TabsTrigger value="contact">Contato</TabsTrigger>
          <TabsTrigger value="payment">Pagamento</TabsTrigger>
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
