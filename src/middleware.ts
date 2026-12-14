import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getCanonicalHost, LEGACY_SITE_HOSTS } from "@/constants";
import { bonusBrandGuides } from "@/data/bonus-guides";

const LEGACY_HOSTS = new Set<string>(LEGACY_SITE_HOSTS);

function productionHosts(canonical: string) {
  return new Set<string>([canonical, `www.${canonical}`, ...LEGACY_SITE_HOSTS]);
}

const compactSlugToCanonical = new Map(
  bonusBrandGuides.map((brand) => [brand.slug.replace(/-/g, ""), brand.slug]),
);

function withNoIndex(response: NextResponse) {
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export function middleware(request: NextRequest) {
  const host = (request.headers.get("host")?.split(":")[0] ?? "").toLowerCase();
  const { pathname } = request.nextUrl;
  const canonical = getCanonicalHost();
  const isProductionHost = productionHosts(canonical).has(host);

  if (
    host &&
    host !== canonical &&
    (host === `www.${canonical}` || LEGACY_HOSTS.has(host))
  ) {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    url.hostname = canonical;
    url.port = "";
    return NextResponse.redirect(url, 308);
  }

  const bonusMatch = pathname.match(/^\/guvenilir-siteler\/([^/]+)\/?$/);
  if (bonusMatch) {
    const slug = decodeURIComponent(bonusMatch[1]);
    const compact = slug.replace(/-/g, "");
    const canonicalSlug = compactSlugToCanonical.get(compact);
    if (canonicalSlug && canonicalSlug !== slug) {
      const url = request.nextUrl.clone();
      url.pathname = `/guvenilir-siteler/${canonicalSlug}`;
      const redirect = NextResponse.redirect(url, 308);
      if (!isProductionHost) return withNoIndex(redirect);
      return redirect;
    }
  }

  if (!isProductionHost) {
    return withNoIndex(NextResponse.next());
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|xml|txt|webmanifest)$).*)"],
};
