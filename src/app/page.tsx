import { headers } from "next/headers";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import { MarketingPage } from "@/components/marketing/MarketingPage";
import { TenantHomePage } from "@/components/tenant/TenantHomePage";

export default async function RootPage() {
  const headersList = await headers();
  const tenantSlug = headersList.get(TENANT_SLUG_HEADER);

  // Se houver tenant, mostrar página do tenant
  if (tenantSlug) {
    return <TenantHomePage tenantSlug={tenantSlug} />;
  }

  // Caso contrário, mostrar landing page da plataforma
  return <MarketingPage />;
}
