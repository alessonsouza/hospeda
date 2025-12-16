import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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

  // Verificar autenticação
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  // Verificar se o usuário pertence ao tenant
  if (session.user.tenantId !== tenant.id) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <AdminSidebar tenantName={tenant.name} tenantSlug={tenant.slug} />
      <div className="lg:pl-64">
        <AdminHeader user={session.user} />
        <main className="p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
