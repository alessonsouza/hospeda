import { db, tenant } from "@/db"
import { eq } from "drizzle-orm"

export type Tenant = typeof tenant.$inferSelect

export const TENANT_HEADER = "x-tenant-id"
export const TENANT_SLUG_HEADER = "x-tenant-slug"

export async function getTenantBySlug(slug: string): Promise<Tenant | null> {
  const result = await db.query.tenant.findFirst({
    where: eq(tenant.slug, slug),
  })
  return result ?? null
}

export async function getTenantByDomain(domain: string): Promise<Tenant | null> {
  const result = await db.query.tenant.findFirst({
    where: eq(tenant.customDomain, domain),
  })
  return result ?? null
}

export async function getTenantById(id: string): Promise<Tenant | null> {
  const result = await db.query.tenant.findFirst({
    where: eq(tenant.id, id),
  })
  return result ?? null
}

export async function resolveTenant(request: Request): Promise<Tenant | null> {
  const url = new URL(request.url)
  const hostname = url.hostname

  // 1. Header X-Tenant-Slug (desenvolvimento)
  const tenantSlugHeader = request.headers.get("x-tenant-slug")
  if (tenantSlugHeader) {
    return getTenantBySlug(tenantSlugHeader)
  }

  // 2. Subdominio (producao)
  // Formato: cabana-do-joao.hospeda.app
  const hostParts = hostname.split(".")
  if (hostParts.length >= 3) {
    const subdomain = hostParts[0]
    // Ignorar subdominios especiais
    if (!["www", "admin", "api"].includes(subdomain)) {
      const tenantResult = await getTenantBySlug(subdomain)
      if (tenantResult) {
        return tenantResult
      }
    }
  }

  // 3. Dominio customizado
  // Ignorar localhost e dominio principal
  if (hostname !== "localhost" && !hostname.endsWith("hospeda.app")) {
    return getTenantByDomain(hostname)
  }

  return null
}

export function isPublicRoute(pathname: string): boolean {
  const publicRoutes = [
    "/",
    "/login",
    "/register",
    "/api/auth",
    "/favicon.ico",
  ]

  return publicRoutes.some((route) => pathname.startsWith(route))
}

export function isAdminRoute(pathname: string): boolean {
  return pathname.startsWith("/admin")
}

export function isApiRoute(pathname: string): boolean {
  return pathname.startsWith("/api")
}

/**
 * Resolve tenant with fallback for development/demo environments.
 * Used in admin routes where a tenant must exist.
 * Falls back to first tenant if none can be resolved from request.
 */
export async function resolveTenantOrFallback(request: Request): Promise<Tenant> {
  let tenantResult = await resolveTenant(request)

  // For development/demo: if no tenant from request, get first tenant
  if (!tenantResult) {
    tenantResult = await db.query.tenant.findFirst() ?? null
  }

  if (!tenantResult) {
    throw new Error("No tenant available")
  }

  return tenantResult
}
