import { NextRequest, NextResponse } from 'next/server';
import {
  STORE_COOKIE_NAME,
  StoreSlug,
  parseStoreSlug,
  resolveStoreFromHost,
  slugToDomain,
} from './lib/store';

export function middleware(request: NextRequest) {
  const queryStore = parseStoreSlug(request.nextUrl.searchParams.get('store'));
  const hostStore = resolveStoreFromHost(request.headers.get('host'));
  const cookieStore = parseStoreSlug(request.cookies.get(STORE_COOKIE_NAME)?.value);

  const resolvedStore: StoreSlug = queryStore ?? hostStore ?? cookieStore ?? 'organic';
  const storeDomain = slugToDomain(resolvedStore);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-store-slug', resolvedStore);
  requestHeaders.set('x-store-domain', storeDomain);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  if (queryStore || request.cookies.get(STORE_COOKIE_NAME)?.value !== resolvedStore) {
    response.cookies.set(STORE_COOKIE_NAME, resolvedStore, {
      path: '/',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
