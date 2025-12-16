import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { TENANT_SLUG_HEADER } from "@/lib/tenant";
import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";

export default async function LoginPage() {
  const session = await auth();

  // Se já estiver logado, redirecionar para o admin
  if (session) {
    redirect("/admin");
  }

  const headersList = await headers();
  const tenantSlug = headersList.get(TENANT_SLUG_HEADER);

  let tenant = null;
  if (tenantSlug) {
    tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <h1
              className="text-2xl font-bold"
              style={{ color: tenant?.primaryColor || "#059669" }}
            >
              {tenant?.name || "Hospeda"}
            </h1>
            <p className="text-gray-500 mt-2">Entre na sua conta</p>
          </div>

          <LoginForm />

          <div className="mt-6 text-center text-sm">
            <span className="text-gray-500">Nao tem uma conta? </span>
            <Link
              href="/register"
              className="text-emerald-600 hover:text-emerald-700 font-medium"
            >
              Cadastre-se
            </Link>
          </div>

          <div className="mt-4 text-center">
            <Link
              href="/"
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Voltar para o site
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
