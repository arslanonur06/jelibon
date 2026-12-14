import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Blog gövdesi için hafif biçimlendirme. Düz paragraflar eskisi gibi <p> olur.
 *  "## Başlık"            → h2 (içindekiler listesine girer)
 *  "### Alt başlık"       → h3
 *  "- madde"              → liste (art arda gelenler birleşir)
 *  "1. madde"             → numaralı liste
 *  "> not"                → vurgulu not kutusu
 *  "| a | b |"            → tablo (ilk satır başlık); hemen ardından "^ açıklama" tablo notu olur
 *  "![alt](/yol.webp)"    → görsel; ardından "^ açıklama" görsel altı yazısı olur
 *  "!![alt](/a)![alt](/b)" → yan yana görseller (telefon ekranları için)
 *  "::cta Metin|Buton|/link" → çağrı kutusu
 *  Satır içinde **kalın** ve [metin](/link) desteklenir.
 */

export type TocItem = { id: string; label: string };

const TR_MAP: Record<string, string> = { ç: "c", ğ: "g", ı: "i", İ: "i", ö: "o", ş: "s", ü: "u" };

export function slugifyHeading(text: string): string {
  return text
    .replace(/[çğıİöşü]/g, (c) => TR_MAP[c] ?? c)
    .toLowerCase()
    .replace(/[^a-z0-9а-яё\s-]/gi, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 64);
}

export function getBlogToc(body: string[]): TocItem[] {
  return body
    .filter((line) => line.startsWith("## "))
    .map((line) => {
      const label = line.slice(3).trim();
      return { id: slugifyHeading(label), label };
    });
}

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**")) {
      out.push(
        <strong key={`${keyBase}-b${i++}`} className="font-semibold text-white">
          {tok.slice(2, -2)}
        </strong>,
      );
    } else {
      const lm = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(tok)!;
      const href = lm[2];
      const external = /^https?:\/\//.test(href);
      out.push(
        external ? (
          <a key={`${keyBase}-a${i++}`} href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#F9A8D4] underline decoration-[#F9A8D4]/40 underline-offset-4 hover:text-white">
            {lm[1]}
          </a>
        ) : (
          <Link key={`${keyBase}-a${i++}`} href={href} className="font-semibold text-[#F9A8D4] underline decoration-[#F9A8D4]/40 underline-offset-4 hover:text-white">
            {lm[1]}
          </Link>
        ),
      );
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const IMG_RE = /!\[([^\]]*)\]\(([^)\s]+)\)/g;

export function BlogRichBody({ body }: { body: string[] }) {
  const nodes: ReactNode[] = [];
  let i = 0;
  const caption = () => {
    const next = body[i + 1];
    if (next && next.startsWith("^ ")) {
      i += 1;
      return next.slice(2).trim();
    }
    return null;
  };

  while (i < body.length) {
    const line = body[i];
    const k = `b${i}`;

    if (line.startsWith("## ")) {
      const label = line.slice(3).trim();
      nodes.push(
        <h2 key={k} id={slugifyHeading(label)} className="scroll-mt-32 pt-6 font-display text-2xl font-semibold leading-snug text-white sm:text-3xl">
          {label}
        </h2>,
      );
    } else if (line.startsWith("### ")) {
      nodes.push(
        <h3 key={k} className="pt-2 text-xl font-semibold text-white">
          {line.slice(4).trim()}
        </h3>,
      );
    } else if (line.startsWith("- ") || /^\d+\.\s/.test(line)) {
      const ordered = !line.startsWith("- ");
      const items: string[] = [];
      while (i < body.length && (ordered ? /^\d+\.\s/.test(body[i]) : body[i].startsWith("- "))) {
        items.push(body[i].replace(ordered ? /^\d+\.\s/ : /^- /, ""));
        i += 1;
      }
      i -= 1;
      const Tag = ordered ? "ol" : "ul";
      nodes.push(
        <Tag key={k} className={ordered ? "list-decimal space-y-2 pl-6 marker:font-semibold marker:text-[#F9A8D4]" : "space-y-2"}>
          {items.map((it, j) => (
            <li key={j} className={ordered ? "pl-1" : "relative pl-6 before:absolute before:left-0 before:top-[0.6em] before:h-2 before:w-2 before:rounded-full before:bg-[#F9A8D4]"}>
              {inline(it, `${k}-${j}`)}
            </li>
          ))}
        </Tag>,
      );
    } else if (line.startsWith("> ")) {
      nodes.push(
        <div key={k} className="rounded-2xl border border-[#F9A8D4]/30 bg-[#F9A8D4]/[0.07] px-5 py-4 text-zinc-200">
          {inline(line.slice(2).trim(), k)}
        </div>,
      );
    } else if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (i < body.length && body[i].startsWith("|")) {
        rows.push(body[i].replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
        i += 1;
      }
      i -= 1;
      const cap = caption();
      const [head, ...rest] = rows;
      nodes.push(
        <figure key={k} className="my-2">
          <div className="overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[520px] border-collapse text-left text-sm">
              <thead className="bg-white/[0.06] text-xs uppercase tracking-wider text-[#C4B5FD]">
                <tr>{head.map((c, j) => <th key={j} className="px-4 py-3 font-semibold">{c}</th>)}</tr>
              </thead>
              <tbody>
                {rest.map((r, ri) => (
                  <tr key={ri} className="border-t border-white/10 align-top">
                    {r.map((c, j) => (
                      <td key={j} className={`px-4 py-3 ${j === 0 ? "font-semibold text-white" : "text-zinc-300"}`}>{inline(c, `${k}-${ri}-${j}`)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {cap ? <figcaption className="mt-2 text-xs text-zinc-500">{cap}</figcaption> : null}
        </figure>,
      );
    } else if (line.startsWith("!![") || line.startsWith("![")) {
      const imgs = Array.from(line.matchAll(IMG_RE)).map((m) => ({ alt: m[1], src: m[2] }));
      const row = line.startsWith("!![");
      const cap = caption();
      nodes.push(
        <figure key={k} className="my-2">
          <div className={row ? "grid grid-cols-3 gap-3 sm:gap-5" : ""}>
            {imgs.map((im, j) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={j} src={im.src} alt={im.alt} loading="lazy" className={row ? "w-full rounded-2xl" : "w-full rounded-2xl border border-white/10"} />
            ))}
          </div>
          {cap ? <figcaption className="mt-3 text-center text-sm text-zinc-500">{cap}</figcaption> : null}
        </figure>,
      );
    } else if (line.startsWith("::cta ")) {
      const [text, label, href] = line.slice(6).split("|").map((s) => s.trim());
      const external = /^https?:\/\//.test(href ?? "");
      nodes.push(
        <div key={k} className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[linear-gradient(120deg,rgba(255,79,168,0.16),rgba(142,107,255,0.14))] p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-base font-semibold text-white">{text}</p>
          {href ? (
            <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#FF4FA8] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#ff6db8]">
              {label}
            </a>
          ) : null}
        </div>,
      );
    } else if (!line.startsWith("^ ")) {
      nodes.push(<p key={k}>{inline(line, k)}</p>);
    }
    i += 1;
  }
  return <>{nodes}</>;
}
