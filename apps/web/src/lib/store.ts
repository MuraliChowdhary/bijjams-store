export type StoreSlug = 'organic' | 'ecoplantix';
export type StoreDomain = 'ORGANIC' | 'ECOPLANTIX';

export const STORE_COOKIE_NAME = 'bijjam_store';
export const TOKEN_COOKIE_NAME = 'bijjam_token';

export function slugToDomain(slug: StoreSlug): StoreDomain {
  return slug === 'ecoplantix' ? 'ECOPLANTIX' : 'ORGANIC';
}

export function domainToSlug(domain: StoreDomain): StoreSlug {
  return domain === 'ECOPLANTIX' ? 'ecoplantix' : 'organic';
}

export function parseStoreSlug(value?: string | null): StoreSlug | null {
  if (!value) return null;
  const normalized = value.toLowerCase().trim();
  if (normalized === 'ecoplantix') return 'ecoplantix';
  if (normalized === 'organic' || normalized === 'bijjam' || normalized === 'bijjamfarms') {
    return 'organic';
  }
  return null;
}

export function resolveStoreFromHost(host?: string | null): StoreSlug | null {
  if (!host) return null;
  if (host.toLowerCase().includes('ecoplantix')) return 'ecoplantix';
  if (host.toLowerCase().includes('bijjam')) return 'organic';
  return null;
}
