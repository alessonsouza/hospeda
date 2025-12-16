import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SettingsGeneralForm } from "@/components/admin/SettingsGeneralForm";
import { SettingsContactForm } from "@/components/admin/SettingsContactForm";
import { SettingsPaymentForm } from "@/components/admin/SettingsPaymentForm";

export default async function SettingsPage() {
  const headersList = await headers();
  const tenantSlug = headersList.get(TENANT_SLUG_HEADER);

  if (!tenantSlug) {
    redirect("/");
  }

  const tenant = await prisma.tenant.findUnique({
    where: { slug: tenantSlug },
    select: {
      id: true,
      name: true,
      slug: true,
      logo: true,
      primaryColor: true,
      ownerName: true,
      ownerEmail: true,
      ownerPhone: true,
      pixKey: true,
      pixKeyType: true,
    },
  });

  if (!tenant) {
    redirect("/");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configuracoes</h1>
        <p className="text-gray-500">
          Gerencie as configuracoes do seu negocio
        </p>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="general">Geral</TabsTrigger>
          <TabsTrigger value="contact">Contato</TabsTrigger>
          <TabsTrigger value="payment">Pagamento</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-6">
          <SettingsGeneralForm tenant={tenant} />
        </TabsContent>

        <TabsContent value="contact" className="mt-6">
          <SettingsContactForm tenant={tenant} />
        </TabsContent>

        <TabsContent value="payment" className="mt-6">
          <SettingsPaymentForm tenant={tenant} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
