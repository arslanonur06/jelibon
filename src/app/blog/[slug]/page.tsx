import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { BonusTopicBrandDirectory } from "@/components/bonus-topic-brand-directory";
import { SporBahisTopicClusters } from "@/components/spor-bahis-topic-clusters";
import { JelibonServiceTopicClusters } from "@/components/jelibon-service-topic-clusters";
import { IgamingContentTopicClusters } from "@/components/igaming-content-topic-clusters";
import { getAllSlugs, getLocalizedPost, getPostsForLocale } from "@/data/blog";
import { BlogRichBody, getBlogToc } from "@/components/blog-rich-body";
import { bonusBrandGuides } from "@/data/bonus-guides";
import { getBonusTopicByBlogSlug } from "@/data/bonus-search-topics-tr";
import { getSporBahisTopicByBlogSlug } from "@/data/spor-bahis-topics-tr";
import { getSporDaliBySlug } from "@/data/spor-dallari-data";
import { getServiceTopicByBlogSlug } from "@/data/jelibon-service-topics-data";
import { getIgamingTopicByBlogSlug } from "@/data/igaming-content-topics-data";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { BreadcrumbJsonLd } from "@/components/site-json-ld";
import { BlogPostJsonLd } from "@/components/blog-post-json-ld";
import { BRAND_NAME, DEFAULT_OG_IMAGE_PATH } from "@/constants";
import { toCanonicalUrl } from "@/lib/seo";
import { getLocale } from "@/lib/i18n/get-locale";

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const locale = getLocale();
  const post = getLocalizedPost(params.slug, locale);
  if (!post) return { title: "Post not found" };

  const path = `/blog/${params.slug}`;
  const canonicalUrl = toCanonicalUrl(path);

  return {
    title: post.title,
    description: post.excerpt,
    authors: [{ name: BRAND_NAME }],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${post.title} | Jelibon Marketing`,
      description: post.excerpt,
      type: "article",
      url: canonicalUrl,
      publishedTime: post.date,
      modifiedTime: post.date,
      images: [{ url: DEFAULT_OG_IMAGE_PATH, alt: post.title }],
    },
  };
}

export default function BlogPostPage({ params }: Props) {
  const locale = getLocale();
  const post = getLocalizedPost(params.slug, locale);
  if (!post) notFound();

  const dict = getDictionary(locale);
  const dateLocale =
    locale === "tr" ? "tr-TR" : locale === "ru" ? "ru-RU" : "en-US";
  const relatedHeading =
    locale === "tr"
      ? "İlgili Yazılar"
      : locale === "ru"
        ? "Похожие статьи"
        : "Related Posts";
  const relatedCta =
    locale === "tr" ? "Yazıyı oku" : locale === "ru" ? "Читать" : "Read post";
  const toc = getBlogToc(post.body);
  const labels =
    locale === "tr"
      ? { inShort: "Kısaca", toc: "İçindekiler", faq: "Sık sorulan sorular", sources: "Kaynaklar ve yöntem" }
      : locale === "ru"
        ? { inShort: "Коротко", toc: "Содержание", faq: "Вопросы и ответы", sources: "Источники и методика" }
        : { inShort: "In short", toc: "Contents", faq: "Questions and answers", sources: "Sources and method" };
  const allLocalizedPosts = getPostsForLocale(locale).filter(
    (entry) => entry.slug !== post.slug,
  );
  const sameCategoryPosts = allLocalizedPosts.filter(
    (entry) => entry.categoryKey === post.categoryKey,
  );
  const fallbackPosts = allLocalizedPosts.filter(
    (entry) => entry.categoryKey !== post.categoryKey,
  );
  const relatedPosts = [...sameCategoryPosts, ...fallbackPosts].slice(0, 3);
  const bonusTopic =
    locale === "tr" ? getBonusTopicByBlogSlug(params.slug) : undefined;
  const sporBahisTopic =
    locale === "tr" ? getSporBahisTopicByBlogSlug(params.slug) : undefined;
  const sporDali = getSporDaliBySlug(params.slug);
  const serviceTopic =
    getServiceTopicByBlogSlug(params.slug);
  const igamingTopic = getIgamingTopicByBlogSlug(params.slug);

  return (
    <div className="relative min-h-screen">
      <BreadcrumbJsonLd
        items={[
          { name: dict.blog.breadcrumbs.home, path: "/" },
          { name: dict.blog.breadcrumbs.blog, path: "/blog" },
          { name: post.title, path: `/blog/${params.slug}` },
        ]}
      />
      <BlogPostJsonLd
        slug={params.slug}
        title={post.title}
        description={post.excerpt}
        datePublished={post.date}
      />
      <SiteHeader />
      <article className="pb-20 pt-36">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            <Link
              href="/"
              className="font-semibold text-[#F9A8D4] transition hover:text-white"
            >
              ← {dict.blog.breadcrumbs.home}
            </Link>
            <Link
              href="/blog"
              className="font-semibold text-[#C4B5FD] transition hover:text-white"
            >
              ← {dict.blog.breadcrumbs.blog}
            </Link>
          </div>
          <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-[#C4B5FD]">
            {post.tag ??
              dict.blog.categoryLabelsByKey[post.categoryKey] ??
              post.categoryKey}
          </p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-white sm:text-5xl">
            {post.title}
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-500">
            <span className="font-semibold text-zinc-300">Jelibon Marketing</span>
            <time dateTime={post.date}>
              {new Date(post.date).toLocaleDateString(dateLocale, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
            <span>{post.readTime}</span>
            {post.dataNote ? (
              <span className="rounded-full border border-white/15 px-3 py-1 text-xs text-zinc-300">
                {post.dataNote}
              </span>
            ) : null}
          </div>
          {post.coverImage?.startsWith("/assets/blog/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.coverImage}
              alt=""
              className="mt-8 aspect-[16/8] w-full rounded-3xl border border-white/10 object-cover"
            />
          ) : null}
          {post.inShort && post.inShort.length > 0 ? (
            <section className="mt-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#F9A8D4]">
                {labels.inShort}
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {post.inShort.map((item) => (
                  <div
                    key={item.value}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"
                  >
                    <p className="font-display text-3xl font-semibold text-white">
                      {item.value}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
          {toc.length > 2 ? (
            <nav
              aria-label={labels.toc}
              className="mt-8 rounded-2xl border border-white/10 bg-[#0c0c18]/60 p-5 sm:p-6"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C4B5FD]">
                {labels.toc}
              </p>
              <ol className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                {toc.map((item, index) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="text-zinc-300 transition hover:text-[#F9A8D4]"
                    >
                      <span className="mr-2 text-zinc-500">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}

          <div className="glass-panel mt-10 rounded-3xl p-8 sm:p-10">
            <p className="text-lg leading-relaxed text-zinc-300">{post.excerpt}</p>
            <div className="mt-10 space-y-6 text-base leading-relaxed text-zinc-300">
              <BlogRichBody body={post.body} />
            </div>
          </div>
          {post.faq && post.faq.length > 0 ? (
            <section className="mt-12">
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    mainEntity: post.faq.map((item) => ({
                      "@type": "Question",
                      name: item.q,
                      acceptedAnswer: { "@type": "Answer", text: item.a },
                    })),
                  }),
                }}
              />
              <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
                {labels.faq}
              </h2>
              <div className="mt-6 grid gap-3">
                {post.faq.map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-white">
                      {item.q}
                      <span className="text-[#F9A8D4] transition group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-3 leading-relaxed text-zinc-300">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ) : null}
          {post.sources && post.sources.length > 0 ? (
            <section className="mt-10 rounded-2xl border border-white/10 p-6">
              <h2 className="text-sm font-semibold uppercase tracking-widest text-[#C4B5FD]">
                {labels.sources}
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-zinc-400">
                {post.sources.map((source) => (
                  <li key={source}>{source}</li>
                ))}
              </ul>
            </section>
          ) : null}
          {bonusTopic ? (
            <div className="mt-12 rounded-3xl border border-white/10 bg-[#0c0c18]/60 p-6 sm:p-8">
              <BonusTopicBrandDirectory
                topic={bonusTopic}
                brands={bonusBrandGuides}
              />
            </div>
          ) : null}
          {(sporBahisTopic || sporDali) ? (
            <SporBahisTopicClusters
              showHubLink
              locale={locale === "en" ? "en" : "tr"}
            />
          ) : null}
          {serviceTopic ? (
            <JelibonServiceTopicClusters
              pillar={serviceTopic.pillar}
              showHubLink
              locale={locale === "en" ? "en" : "tr"}
            />
          ) : null}
          {igamingTopic ? (
            <IgamingContentTopicClusters
              pillar={igamingTopic.pillar}
              showHubLink
              locale={locale === "en" ? "en" : "tr"}
            />
          ) : null}
          {relatedPosts.length > 0 ? (
            <section className="mt-12">
              <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
                {relatedHeading}
              </h2>
              <div className="mt-6 grid gap-4">
                {relatedPosts.map((relatedPost, index) => (
                  <Link
                    key={relatedPost.slug}
                    href={`/blog/${relatedPost.slug}`}
                    className="glass-panel group relative overflow-hidden rounded-2xl border border-white/10 bg-transparent p-5 shadow-[0_16px_36px_rgba(0,0,0,0.16)] transition duration-500 hover:-translate-y-1.5 hover:border-[#A78BFA]/40 hover:shadow-[0_24px_50px_rgba(0,0,0,0.28)]"
                  >
                    <div
                      className="pointer-events-none absolute inset-x-[-16%] top-[-24%] h-24 rounded-full bg-[radial-gradient(circle,rgba(167,139,250,0.18)_0%,rgba(167,139,250,0)_68%)] opacity-0 blur-2xl transition duration-500 group-hover:translate-y-2 group-hover:opacity-100"
                      aria-hidden
                    />
                    <div
                      className="pointer-events-none absolute inset-y-0 left-[-35%] w-1/2 -skew-x-12 bg-[linear-gradient(90deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0.12)_50%,rgba(255,255,255,0)_100%)] opacity-0 blur-xl transition duration-700 group-hover:left-[120%] group-hover:opacity-100"
                      aria-hidden
                    />
                    <div
                      className="pointer-events-none absolute inset-[-8%] bg-cover bg-center opacity-[0.98] saturate-[1.15] brightness-[1.18] contrast-[1.28] transition duration-500 group-hover:scale-[1.04]"
                      style={{
                        backgroundImage: "url('/assets/morlines-blog-card-bg.png')",
                        backgroundPosition:
                          index % 2 === 0 ? "center top" : "center bottom",
                        backgroundSize: "cover",
                      }}
                      aria-hidden
                    />
                    <div
                      className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(5,5,16,0.36)_0%,rgba(5,5,16,0.64)_100%)]"
                      aria-hidden
                    />
                    <p className="relative z-[1] text-xs font-semibold uppercase tracking-widest text-[#C4B5FD] transition duration-500 group-hover:text-[#E9D5FF]">
                      {dict.blog.categoryLabelsByKey[relatedPost.categoryKey] ??
                        relatedPost.categoryKey}
                    </p>
                    <h3 className="relative z-[1] mt-2 text-lg font-semibold text-white transition duration-500 group-hover:translate-y-[-1px] group-hover:text-[#F8D8FF]">
                      {relatedPost.title}
                    </h3>
                    <p className="relative z-[1] mt-2 line-clamp-2 text-sm text-zinc-300 transition duration-500 group-hover:text-white">
                      {relatedPost.excerpt}
                    </p>
                    <div className="relative z-[1] mt-3 flex items-center justify-between text-xs text-zinc-400 transition duration-500 group-hover:text-zinc-300">
                      <span>{relatedPost.readTime}</span>
                      <span className="font-semibold text-[#F9A8D4] transition duration-500 group-hover:translate-x-1">
                        {relatedCta} →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </article>
      <SiteFooter />
    </div>
  );
}
