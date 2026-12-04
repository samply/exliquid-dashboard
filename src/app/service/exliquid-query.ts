export interface ExliquidQueryParams {
  /** Count samples collected up to and including this date. */
  until: Date;
  /** Only count specimens with status 'available'. */
  availableOnly: boolean;
}

function isoDate(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Builds the query sent to the sites' exliquid-backend via Spot and Beam:
 * base64 of `{ lang: 'exliquid', until: 'YYYY-MM-DD', availableOnly }`.
 * The backend builds the CQL itself, so only these parameters are sent.
 */
export function buildExliquidRequest({
  until,
  availableOnly,
}: ExliquidQueryParams): string {
  return toBase64(
    JSON.stringify({ lang: 'exliquid', until: isoDate(until), availableOnly })
  );
}

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}

export function fromBase64(base64: string): string {
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
