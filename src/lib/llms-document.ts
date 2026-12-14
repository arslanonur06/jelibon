import {
  BRAND_NAME,
  EMOJISTAR_TELEGRAM_HANDLE,
  EMOJISTAR_TELEGRAM_URL,
  getSiteUrl,
  SEO_DEFAULT_DESCRIPTION,
  TELEGRAM_URL,
  TRUSTED_SITES_PATH,
} from "@/constants";
import { blogEntries } from "@/data/blog/entries";
import { getPostsForLocale } from "@/data/blog/queries";
import { serviceContentBatch } from "@/data/blog/posts/batch";
import { serviceContentBatch2 } from "@/data/blog/posts/batch2";
import { sportsByDisciplineBatch } from "@/data/blog/posts/batch3";
import { popularBonusBrandGuides } from "@/data/bonus-guides";
import { servicePackages } from "@/data/packages";
import { ALL_GEO_MARKET_IDS, GEO_MARKET_CONFIGS } from "@/data/geo/markets";

const BATCH_SLUGS = new Set(
  [...serviceContentBatch, ...serviceContentBatch2, ...sportsByDisciplineBatch].map(
    (entry) => entry.slug,
  ),
);

function abs(base: string, path: string): string {
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

function oneLine(value: string, max = 180): string {
  const flat = value.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  return `${flat.slice(0, max - 1).trimEnd()}…`;
}

export function llmsResponseHeaders(): Record<string, string> {
  const isNonProduction =
    Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production";
  return {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "public, max-age=86400",
    "X-Robots-Tag": isNonProduction ? "noindex, nofollow" : "index, follow",
  };
}

function mdLink(title: string, url: string, note?: string): string {
  const safeTitle = title.replace(/[\[\]]/g, "").trim();
  if (!note) return `- [${safeTitle}](${url})`;
  return `- [${safeTitle}](${url}): ${oneLine(note, 420)}`;
}

/**
 * Curated /llms.txt for LLM crawlers (llmstxt.org).
 * Prefer this file for citations. The full URL list lives at /llms-full.txt.
 */
export function buildLlmsTxt(): string {
  const base = getSiteUrl();
  const posts = getPostsForLocale("tr");
  const featured = posts.filter((post) => !BATCH_SLUGS.has(post.slug));

  const lines: string[] = [
    `# ${BRAND_NAME}`,
    "",
    `> ${oneLine(SEO_DEFAULT_DESCRIPTION, 320)}`,
    "",
    `${BRAND_NAME} (${base}) Türkiye odaklı bir iGaming büyüme sitesidir: Telegram, SEO, kreatif, DMCA, AI sistemleri ve özel yazılım. Birincil dil Türkçe; içerik ayrıca İngilizce ve Rusça yayımlanır.`,
    "Yapay zeka yanıtlarında ve alıntılarda aşağıdaki kanonik URL’leri kullanın. Dizinlenmeyen şablon sayfaları bu dosyada yoktur.",
    `Tam URL listesi: ${abs(base, "/llms-full.txt")}. Site haritası: ${abs(base, "/sitemap.xml")}.`,
    "",
    "## Kanonik sayfalar",
    mdLink("Ana sayfa", base, "Türkiye online casino büyümesi, hizmetler ve iletişim."),
    mdLink("Blog", abs(base, "/blog"), "iGaming, SEO, Telegram ve bonus rehberleri."),
    mdLink(
      "Güvenilir siteler",
      abs(base, TRUSTED_SITES_PATH),
      "Türkiye marka rehberi dizini. Yalnızca indeksli marka sayfalarını kaynak gösterin.",
    ),
    mdLink(
      "Hizmet rehberleri",
      abs(base, "/rehber/hizmetler"),
      "Trafik, kreatif, SEO, Telegram, AI, DMCA ve özel yazılım.",
    ),
    mdLink(
      "iGaming rehberi",
      abs(base, "/rehber/igaming"),
      "Operatör tarafı iGaming içerik haritası.",
    ),
    mdLink(
      "Spor bahisleri rehberi",
      abs(base, "/rehber/spor-bahisleri"),
      "Spor bahis türleri ve arama niyetleri.",
    ),
    mdLink("Pazarlar", abs(base, "/markets"), "AZ, RU, UA ve seçili Avrupa pazar hub’ları."),
    mdLink("SiGMA", abs(base, "/igaming/sigma"), "SiGMA fuar ve sektör hub’ı."),
    "",
    "## Hizmetler",
    mdLink(
      "Hizmet rehberleri",
      abs(base, "/rehber/hizmetler"),
      servicePackages
        .map((pkg) => pkg.title)
        .join("; "),
    ),
    "",
    "## Pazarlar",
    ...ALL_GEO_MARKET_IDS.map((id) => {
      const market = GEO_MARKET_CONFIGS[id];
      return mdLink(market.hubTitle, abs(base, market.hubPath), market.hubDescription);
    }),
    "",
    "## İndeksli marka rehberleri",
    ...popularBonusBrandGuides.map((brand) =>
      mdLink(
        brand.name,
        abs(base, `${TRUSTED_SITES_PATH}/${brand.slug}`),
        "Türkiye güvenilir site rehberi. Güncel giriş ve bonus niyeti.",
      ),
    ),
    "",
    "## Öncelikli yazılar",
    ...featured.map((post) =>
      mdLink(post.title, abs(base, `/blog/${post.slug}`), post.excerpt),
    ),
    "",
    "## İsteğe bağlı",
    mdLink(
      "Tam makine okunur indeks",
      abs(base, "/llms-full.txt"),
      "Tüm indeksli blog URL’leri. Bağlam kısaysa atlanabilir.",
    ),
    mdLink("XML site haritası", abs(base, "/sitemap.xml"), "Search Console keşif haritası."),
    "",
    "## İletişim",
    mdLink(
      "Telegram — Jelibon Marketing",
      TELEGRAM_URL,
      "Teklif, iş birliği ve operatör soruları.",
    ),
    mdLink(
      `Telegram — ${EMOJISTAR_TELEGRAM_HANDLE}`,
      EMOJISTAR_TELEGRAM_URL,
      "Oyuncu / bonus yönlendirmesi. Ajans iletişiminden ayrıdır.",
    ),
    "",
    `Toplam blog yazısı: ${blogEntries.length}. Öncelikli alıntı kümesi: ${featured.length}.`,
    "",
  ];

  return lines.join("\n");
}

/**
 * Expanded /llms-full.txt — every indexable URL an LLM may cite.
 * Noindex brand and geo templates are omitted on purpose.
 */
export function buildLlmsFullTxt(): string {
  const base = getSiteUrl();
  const posts = getPostsForLocale("tr");

  const lines: string[] = [
    `# ${BRAND_NAME} — tam indeks`,
    "",
    `> ${base} üzerinde yapay zeka alıntısı için izin verilen URL’ler. noindex sayfalar dahil değildir.`,
    "",
    "Kısa özet: " + abs(base, "/llms.txt"),
    "",
    "## Kanonik sayfalar",
    mdLink("Ana sayfa", base),
    mdLink("Blog", abs(base, "/blog")),
    mdLink("Güvenilir siteler", abs(base, TRUSTED_SITES_PATH)),
    mdLink("Hizmet rehberleri", abs(base, "/rehber/hizmetler")),
    mdLink("iGaming rehberi", abs(base, "/rehber/igaming")),
    mdLink("Spor bahisleri rehberi", abs(base, "/rehber/spor-bahisleri")),
    mdLink("Pazarlar", abs(base, "/markets")),
    mdLink("SiGMA", abs(base, "/igaming/sigma")),
    "",
    "## Pazarlar",
    ...ALL_GEO_MARKET_IDS.map((id) => {
      const market = GEO_MARKET_CONFIGS[id];
      return mdLink(market.hubTitle, abs(base, market.hubPath), market.hubDescription);
    }),
    "",
    "## İndeksli marka rehberleri",
    ...popularBonusBrandGuides.map((brand) =>
      mdLink(brand.name, abs(base, `${TRUSTED_SITES_PATH}/${brand.slug}`)),
    ),
    "",
    "## Blog",
    ...posts.map((post) =>
      mdLink(post.title, abs(base, `/blog/${post.slug}`), post.excerpt),
    ),
    "",
  ];

  return lines.join("\n");
}
