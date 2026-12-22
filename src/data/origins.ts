/**
 * Origin lists shared by every way out of the app (NFR-PRIV-003): the
 * assistant's providers (ADR 0016) and the data sources (ADR 0040). An entry
 * is an exact origin, or `scheme://host:*` for any port on that host.
 */

/** Whether a URL's origin is on the list; a `:*` entry allows any port. */
export function originAllowed(url: string, list: readonly string[]): boolean {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  return list.some((o) =>
    o.endsWith(':*') ? `${u.protocol}//${u.hostname}` === o.slice(0, -2) : u.origin === o
  );
}
