import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { TENANT_HEADER, TENANT_SLUG_HEADER } from "./lib/tenant";

// Lista de rotas que não precisam de tenant
const TENANT_EXEMPT_ROUTES = [
  "/_next",
  "/api/auth",
  "/favicon.ico",
  "/public",
];

// Lista de rotas do marketing (domínio principal)
const MARKETING_ROUTES = ["/pricing", "/about", "/contact"];

export async function middleware(request: NextRequest) {
  const { pathname, hostname } = request.nextUrl;

  // Ignorar rotas estáticas e de autenticação
  if (TENANT_EXEMPT_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Verificar se é o domínio principal (marketing)
  const isMainDomain =
    hostname === "localhost" ||
    hostname === "hospeda.app" ||
    hostname === "www.hospeda.app";

  // Se for domínio principal e rota de marketing, não precisa de tenant
  if (isMainDomain && (pathname === "/" || MARKETING_ROUTES.some((r) => pathname.startsWith(r)))) {
    return NextResponse.next();
  }

  // Resolver tenant
  let tenantId: string | null = null;
  let tenantSlug: string | null = null;

  // 1. Header X-Tenant-Slug (desenvolvimento)
  const headerSlug = request.headers.get("x-tenant-slug");
  if (headerSlug) {
    // Em desenvolvimento, fazemos lookup do tenant
    // Nota: Por limitações do middleware edge, não podemos fazer queries diretas
    // Vamos passar o slug e fazer o lookup no servidor
    tenantSlug = headerSlug;
  }

  // 2. Subdomínio (produção)
  if (!tenantSlug) {
    const hostParts = hostname.split(".");
    if (hostParts.length >= 2 && !isMainDomain) {
      const subdomain = hostParts[0];
      if (!["www", "admin", "api"].includes(subdomain)) {
        tenantSlug = subdomain;
      }
    }
  }

  // 3. Domínio customizado
  if (!tenantSlug && !isMainDomain && hostname !== "localhost") {
    // Para domínios customizados, passamos o hostname para lookup
    const response = NextResponse.next();
    response.headers.set("x-custom-domain", hostname);
    return response;
  }

  // Se não encontrou tenant e não é rota de marketing
  if (!tenantSlug && !isMainDomain) {
    // Redirecionar para página de tenant não encontrado
    return NextResponse.redirect(new URL("/not-found", request.url));
  }

  // Criar response com headers do tenant
  const response = NextResponse.next();

  if (tenantSlug) {
    response.headers.set(TENANT_SLUG_HEADER, tenantSlug);
  }

  if (tenantId) {
    response.headers.set(TENANT_HEADER, tenantId);
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
