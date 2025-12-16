import { headers } from "next/headers";
import { prisma } from "./prisma";
import type { Tenant } from "@prisma/client";

export const TENANT_HEADER = "x-tenant-id";
export const TENANT_SLUG_HEADER = "x-tenant-slug";

export async function getTenantBySlug(slug: string): Promise<Tenant | null> {
  return prisma.tenant.findUnique({
    where: { slug },
  });
}

export async function getTenantByDomain(domain: string): Promise<Tenant | null> {
  return prisma.tenant.findUnique({
    where: { customDomain: domain },
  });
}

export async function getTenantById(id: string): Promise<Tenant | null> {
  return prisma.tenant.findUnique({
    where: { id },
  });
}

export async function getTenantFromHeaders(): Promise<Tenant | null> {
  const headersList = await headers();
  const tenantId = headersList.get(TENANT_HEADER);

  if (!tenantId) {
    return null;
  }

  return getTenantById(tenantId);
}

export async function resolveTenant(request: Request): Promise<Tenant | null> {
  const url = new URL(request.url);
  const hostname = url.hostname;

  // 1. Header X-Tenant-Slug (desenvolvimento)
  const tenantSlugHeader = request.headers.get("x-tenant-slug");
  if (tenantSlugHeader) {
    return getTenantBySlug(tenantSlugHeader);
  }

  // 2. Subdomínio (produção)
  // Formato: cabana-do-joao.hospeda.app
  const hostParts = hostname.split(".");
  if (hostParts.length >= 3) {
    const subdomain = hostParts[0];
    // Ignorar subdomínios especiais
    if (!["www", "admin", "api"].includes(subdomain)) {
      const tenant = await getTenantBySlug(subdomain);
      if (tenant) {
        return tenant;
      }
    }
  }

  // 3. Domínio customizado
  // Ignorar localhost e domínio principal
  if (hostname !== "localhost" && !hostname.endsWith("hospeda.app")) {
    return getTenantByDomain(hostname);
  }

  return null;
}

export function isPublicRoute(pathname: string): boolean {
  const publicRoutes = [
    "/",
    "/login",
    "/register",
    "/api/auth",
    "/_next",
    "/favicon.ico",
  ];

  return publicRoutes.some((route) => pathname.startsWith(route));
}

export function isAdminRoute(pathname: string): boolean {
  return pathname.startsWith("/admin");
}

export function isApiRoute(pathname: string): boolean {
  return pathname.startsWith("/api");
}
