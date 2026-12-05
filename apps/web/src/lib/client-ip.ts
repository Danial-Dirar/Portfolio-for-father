import { isIP } from 'node:net';

/**
 * The visitor's address from an X-Forwarded-For chain, counted from the right.
 *
 * `hops` is how many proxies you run in front of Next.js that append to the
 * header (Vercel, or nginx with `$proxy_add_x_forwarded_for`, is 1). Everything
 * to the left of those entries was written by the visitor and can be faked, so
 * it is never used. With 0 hops the header itself may come from the visitor, so
 * no address is returned.
 */
export function clientIpFromChain(header: string | null, hops: number): string | undefined {
  if (!Number.isInteger(hops) || hops < 1 || !header) return undefined;
  const chain = header
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const ip = chain[chain.length - hops];
  return ip && isIP(ip) ? ip : undefined;
}
