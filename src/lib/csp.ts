type CspOptions = {
  nonce?: string;
  isDev: boolean;
  isProd: boolean;
};

/**
 * CSP hybride :
 * - pages publiques statiques : `'unsafe-inline'` pour les scripts générés par Next.js,
 *   ce qui préserve le cache et le rendu statique ;
 * - pages authentifiées dynamiques : nonce + `strict-dynamic`.
 *
 * `style-src` autorise les styles inline car React et BlockNote en produisent.
 */
export function buildCsp({ nonce, isDev, isProd }: CspOptions): string {
  const scriptSrc = nonce ? `'self' 'nonce-${nonce}' 'strict-dynamic'` : "'self' 'unsafe-inline'";
  const devEval = isDev ? " 'unsafe-eval'" : "";

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}${devEval}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    isProd ? "upgrade-insecure-requests" : "",
  ]
    .filter(Boolean)
    .join("; ");
}
