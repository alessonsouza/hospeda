import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { NewPropertyForm } from "@/components/admin/NewPropertyForm";

export default async function NewPropertyPage() {
  const headersList = await headers();
  const tenantSlug = headersList.get(TENANT_SLUG_HEADER);

  if (!tenantSlug) {
    redirect("/");
  }

  const tenant = await prisma.tenant.findUnique({
    where: { slug: tenantSlug },
  });

  if (!tenant) {
    redirect("/");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/properties">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Nova Propriedade</h1>
          <p className="text-gray-500">Adicione uma nova propriedade</p>
        </div>
      </div>

      <NewPropertyForm />
    </div>
  );
}
