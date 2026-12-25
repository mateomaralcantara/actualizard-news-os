import { createHash, timingSafeEqual } from "node:crypto";

export const ADMIN_USER = "admin";

// Valores de ejemplo publicados en el repositorio: nunca sirven en producción.
const PLACEHOLDER_SECRETS = new Set(["dev-admin-secret", "ci-placeholder"]);

function sameText(a: string, b: string): boolean {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

/**
 * Comprueba las credenciales HTTP Basic del panel contra ADMIN_SECRET.
 * En producción, sin un ADMIN_SECRET válido, el acceso queda cerrado.
 */
export function isAdminAuthorized(headers: Headers): boolean {
  if (process.env.NODE_ENV !== "production") {
    return true;
  }

  const secret = process.env.ADMIN_SECRET?.trim();

  if (!secret || PLACEHOLDER_SECRETS.has(secret)) {
    return false;
  }

  const [scheme, encoded] = (headers.get("authorization") ?? "").split(" ");

  if (scheme?.toLowerCase() !== "basic" || !encoded) {
    return false;
  }

  const decoded = Buffer.from(encoded, "base64").toString("utf8");
  const separator = decoded.indexOf(":");

  if (separator < 0) {
    return false;
  }

  const validUser = sameText(decoded.slice(0, separator), ADMIN_USER);
  const validSecret = sameText(decoded.slice(separator + 1), secret);

  return validUser && validSecret;
}

/** Segunda barrera para las rutas que escriben o gastan crédito de IA. */
export function requireAdminApi(request: Request): Response | null {
  return isAdminAuthorized(request.headers)
    ? null
    : Response.json({ error: "No autorizado" }, { status: 401 });
}
