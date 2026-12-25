import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";

// La API está cerrada por defecto. Solo quedan abiertas las rutas que usan los
// lectores y las que validan su propio secreto (scheduler y discovery/run).
const PUBLIC_API = [
  /^\/api\/comments\/[^/]+$/,
  /^\/api\/social-image\/[^/]+$/,
  /^\/api\/health$/,
  /^\/api\/scheduler\/run$/,
  /^\/api\/discovery\/run$/
];

function isCrossSiteWrite(request: NextRequest): boolean {
  if (request.method === "GET" || request.method === "HEAD") {
    return false;
  }

  const site = request.headers.get("sec-fetch-site");

  if (site) {
    return site !== "same-origin" && site !== "none";
  }

  const origin = request.headers.get("origin");

  if (!origin) {
    return false;
  }

  try {
    return new URL(origin).host !== request.headers.get("host");
  } catch {
    return true;
  }
}

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/+$/, "") || "/";

  if (PUBLIC_API.some(pattern => pattern.test(path))) {
    return NextResponse.next();
  }

  // El navegador reenvía las credenciales solo: se rechazan los envíos que
  // provengan de otro sitio.
  if (isCrossSiteWrite(request)) {
    return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });
  }

  if (isAdminAuthorized(request.headers)) {
    return NextResponse.next();
  }

  const headers = new Headers({
    "Cache-Control": "no-store",
    "Content-Type": "text/plain; charset=utf-8"
  });

  // Una precarga en segundo plano no debe abrir la ventana de contraseña.
  const mode = request.headers.get("sec-fetch-mode");
  const isApi = path.startsWith("/api");

  if (isApi || !mode || mode === "navigate") {
    headers.set(
      "WWW-Authenticate",
      'Basic realm="Actualizard Command Center", charset="UTF-8"'
    );
  }

  return new NextResponse("Acceso restringido.", { status: 401, headers });
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/:path*"]
};
