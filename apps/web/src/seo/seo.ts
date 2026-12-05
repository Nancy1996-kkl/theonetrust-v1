import type { UiLang } from '../components/ui/ui-strings.ts';
import { TRUST_FACTS, brandName, type TrustFacts } from '../config/trust-facts.ts';
import { POLICIES } from '../content/policies.ts';
import { localizedPath } from '../i18n/lang.ts';

/**
 * Search and sharing metadata (issue #16). One list drives page titles, descriptions, canonical
 * URLs, hreflang alternates, Open Graph, sitemap.xml, robots.txt and the static prerender.
 * Only indexable public pages are listed (docs/design/sitemap.md "Search engines").
 */
export const SITE_ORIGIN = 'https://theonetrust.in';

export type Bilingual = Record<UiLang, string>;

export interface IndexablePage {
  /** English path; the Tamil mirror is /ta + path (ADR 0004). */
  path: '/' | '/terms' | '/privacy' | '/refund-policy';
  title: Bilingual;
  description: Bilingual;
}

const SITE = 'Theonetrust';

/**
 * Titles and descriptions from the SEO / GEO / AEO plan (client, Dec 2026): what the page is and
 * where the trust is, titles under 60 characters, descriptions under 155. Facts only — no
 * registration, tax status or figures until #1 confirms them.
 */
export const INDEXABLE_PAGES: IndexablePage[] = [
  {
    path: '/',
    title: {
      en: 'Theonetrust – Charitable Trust in Kanchipuram',
      ta: 'தி ஒன் டிரஸ்ட் – காஞ்சிபுரம் அறக்கட்டளை',
    },
    description: {
      en: 'A small charitable trust in Kanchipuram, Tamil Nadu helping with school fees, medicines, food and care for elders. Ask for help or support a family in need.',
      ta: 'காஞ்சிபுரத்தில் கல்விக் கட்டணம், மருந்து, உணவு, முதியோர் கவனிப்புக்கு உதவும் சிறிய அறக்கட்டளை. உதவி கேட்கலாம், அல்லது ஒரு குடும்பத்துக்குத் துணை நிற்கலாம்.',
    },
  },
  {
    path: POLICIES.terms.path,
    title: {
      en: 'Terms of Use – Theonetrust, Kanchipuram',
      ta: 'பயன்பாட்டு விதிமுறைகள் – தி ஒன் டிரஸ்ட்',
    },
    description: {
      en: 'The terms for using the Theonetrust website: donations, help requests, acknowledgements and how the trust uses the money it receives.',
      ta: 'தி ஒன் டிரஸ்ட் இணையதளத்தைப் பயன்படுத்தும் விதிமுறைகள்: நன்கொடை, உதவிக் கோரிக்கை, ஒப்புகை, பணம் எப்படிப் பயன்படுகிறது.',
    },
  },
  {
    path: POLICIES.privacy.path,
    title: {
      en: 'Privacy Policy – Theonetrust, Kanchipuram',
      ta: 'தனியுரிமைக் கொள்கை – தி ஒன் டிரஸ்ட்',
    },
    description: {
      en: 'What details Theonetrust collects when you donate or ask for help, why, how long it keeps them, and how to ask for them to be removed.',
      ta: 'நன்கொடை கொடுக்கும்போதும் உதவி கேட்கும்போதும் தி ஒன் டிரஸ்ட் எந்த விவரங்களைப் பெறுகிறது, ஏன், எவ்வளவு காலம் வைத்திருக்கும் என்பது.',
    },
  },
  {
    path: POLICIES.refund.path,
    title: {
      en: 'Refund & Cancellation Policy – Theonetrust',
      ta: 'பணம் திருப்பித் தரும் கொள்கை – தி ஒன் டிரஸ்ட்',
    },
    description: {
      en: 'When a donation to Theonetrust can be refunded or corrected, how to ask, and how long the money takes to come back to your account.',
      ta: 'தி ஒன் டிரஸ்ட்டுக்குக் கொடுத்த நன்கொடை எப்போது திருப்பித் தரப்படும் அல்லது திருத்தப்படும், எப்படிக் கேட்பது என்பது.',
    },
  },
];

/** The share card the prerender copies to the site root (scripts/prerender.mjs). */
export const SHARE_IMAGE = {
  path: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: {
    en: 'Theonetrust – charitable trust in Kanchipuram, Tamil Nadu',
    ta: 'தி ஒன் டிரஸ்ட் – காஞ்சிபுரம், தமிழ்நாடு அறக்கட்டளை',
  },
} as const;

/** The square logo the prerender copies to the site root (schema.org `logo`). */
export const LOGO_PATH = '/logo.png';

/** One description of the trust, the same in llms.txt, the schema and the share card. */
export const TRUST_SUMMARY: Bilingual = {
  en: 'A small charitable trust in Kanchipuram, Tamil Nadu. It helps families nearby with school and college fees, medicines and hospital travel, food and grocery kits, and care for elders who live alone.',
  ta: 'காஞ்சிபுரம், தமிழ்நாட்டில் உள்ள சிறிய அறக்கட்டளை. அருகிலுள்ள குடும்பங்களுக்குப் பள்ளி, கல்லூரிக் கட்டணம், மருந்து, மருத்துவமனைப் பயணச் செலவு, உணவு, மளிகை, தனியாக வாழும் முதியோர் கவனிப்பு என்று உதவுகிறது.',
};

export const HREFLANG: Record<UiLang, string> = { en: 'en-IN', ta: 'ta-IN' };

export function absoluteUrl(path: string, origin = SITE_ORIGIN): string {
  return `${origin}${path}`;
}

export interface HeadTag {
  tag: 'title' | 'meta' | 'link';
  attrs: Record<string, string>;
  text?: string;
}

/** Every head tag for one page in one language. Pure — used by React and the prerender. */
export function headTags(page: IndexablePage, lang: UiLang, origin = SITE_ORIGIN): HeadTag[] {
  const url = absoluteUrl(localizedPath(page.path, lang), origin);
  const other: UiLang = lang === 'en' ? 'ta' : 'en';
  return [
    { tag: 'title', attrs: {}, text: page.title[lang] },
    { tag: 'meta', attrs: { name: 'description', content: page.description[lang] } },
    { tag: 'link', attrs: { rel: 'canonical', href: url } },
    {
      tag: 'link',
      attrs: {
        rel: 'alternate',
        hreflang: HREFLANG.en,
        href: absoluteUrl(localizedPath(page.path, 'en'), origin),
      },
    },
    {
      tag: 'link',
      attrs: {
        rel: 'alternate',
        hreflang: HREFLANG.ta,
        href: absoluteUrl(localizedPath(page.path, 'ta'), origin),
      },
    },
    {
      tag: 'link',
      attrs: {
        rel: 'alternate',
        hreflang: 'x-default',
        href: absoluteUrl(localizedPath(page.path, 'en'), origin),
      },
    },
    { tag: 'meta', attrs: { property: 'og:type', content: 'website' } },
    { tag: 'meta', attrs: { property: 'og:site_name', content: SITE } },
    { tag: 'meta', attrs: { property: 'og:title', content: page.title[lang] } },
    { tag: 'meta', attrs: { property: 'og:description', content: page.description[lang] } },
    { tag: 'meta', attrs: { property: 'og:url', content: url } },
    { tag: 'meta', attrs: { property: 'og:locale', content: HREFLANG[lang].replace('-', '_') } },
    {
      tag: 'meta',
      attrs: { property: 'og:locale:alternate', content: HREFLANG[other].replace('-', '_') },
    },
    // Share card (SEO plan, Dec 2026): a picture when a link is shared on WhatsApp or Facebook.
    {
      tag: 'meta',
      attrs: { property: 'og:image', content: absoluteUrl(SHARE_IMAGE.path, origin) },
    },
    { tag: 'meta', attrs: { property: 'og:image:width', content: String(SHARE_IMAGE.width) } },
    { tag: 'meta', attrs: { property: 'og:image:height', content: String(SHARE_IMAGE.height) } },
    { tag: 'meta', attrs: { property: 'og:image:alt', content: SHARE_IMAGE.alt[lang] } },
    { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
    { tag: 'meta', attrs: { name: 'twitter:title', content: page.title[lang] } },
    { tag: 'meta', attrs: { name: 'twitter:description', content: page.description[lang] } },
    {
      tag: 'meta',
      attrs: { name: 'twitter:image', content: absoluteUrl(SHARE_IMAGE.path, origin) },
    },
  ];
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function headTagsToHtml(tags: HeadTag[]): string {
  return tags
    .map(({ tag, attrs, text }) => {
      const a = Object.entries(attrs)
        .map(([k, v]) => ` ${k}="${escapeHtml(v)}"`)
        .join('');
      return tag === 'title' ? `<title>${escapeHtml(text ?? '')}</title>` : `<${tag}${a} />`;
    })
    .join('\n    ');
}

/**
 * schema.org NGO with verified fields only — anything null in trust-facts is left out, never
 * guessed (no legal name, registration or tax status until #1 confirms them).
 */
export function ngoJsonLd(
  facts: TrustFacts,
  lang: UiLang,
  origin = SITE_ORIGIN,
): Record<string, unknown> {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'NGO',
    name: facts.legalName ?? brandName(facts.siteName),
    url: absoluteUrl(localizedPath('/', lang), origin),
    logo: absoluteUrl(LOGO_PATH, origin),
    image: absoluteUrl(SHARE_IMAGE.path, origin),
    description: TRUST_SUMMARY[lang],
    inLanguage: [HREFLANG.ta, HREFLANG.en],
    knowsLanguage: ['ta', 'en'],
  };
  const sameAs = Object.values(facts.social ?? {}).filter(
    (url): url is string => typeof url === 'string' && /^https:\/\//.test(url),
  );
  if (sameAs.length > 0) data.sameAs = sameAs;
  if (facts.email) data.email = facts.email;
  if (facts.phone) data.telephone = facts.phone.tel;
  if (facts.area) data.areaServed = facts.area[lang];
  if (facts.address) {
    data.address = {
      '@type': 'PostalAddress',
      streetAddress: facts.address.en,
      addressCountry: 'IN',
    };
  }
  return data;
}

/** schema.org WebSite: the site's name and languages (entity data for search and AI answers). */
export function websiteJsonLd(
  facts: TrustFacts,
  lang: UiLang,
  origin = SITE_ORIGIN,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: brandName(facts.siteName),
    url: absoluteUrl(localizedPath('/', lang), origin),
    inLanguage: HREFLANG[lang],
  };
}

/** schema.org FAQPage from the questions and answers shown on the page — never more. */
export function faqJsonLd(items: { question: string; answer: string }[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
}

/** Fills `{phone}` and `{hours}` in a FAQ answer from the confirmed trust facts. */
export function fillFaqText(text: string, facts: TrustFacts, lang: UiLang): string {
  const phone =
    facts.phone?.display ??
    (lang === 'ta' ? '“எங்களோடு பேசலாம்” பகுதியில் உள்ள எண்' : 'the number under “Talk to us”');
  const hours = facts.callHours?.[lang] ?? '';
  const hoursText = lang === 'en' ? hours.charAt(0).toLowerCase() + hours.slice(1) : hours;
  return text
    .replace(/\{phone\}/g, phone)
    .replace(/(, | — )?\{hours\}/g, (_m: string, sep: string | undefined) =>
      hoursText ? `${sep ?? ''}${hoursText}` : '',
    )
    .trim();
}

/** JSON for a <script type="application/ld+json">, safe against </script> injection. */
export function jsonLdText(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** sitemap.xml with hreflang alternates for every indexable page in both languages. */
export function buildSitemapXml(origin = SITE_ORIGIN, pages = INDEXABLE_PAGES): string {
  const urls = pages.flatMap((page) =>
    (['en', 'ta'] as const).map((lang) => {
      const alternates = (['en', 'ta'] as const)
        .map(
          (alt) =>
            `    <xhtml:link rel="alternate" hreflang="${HREFLANG[alt]}" href="${absoluteUrl(localizedPath(page.path, alt), origin)}"/>`,
        )
        .concat(
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl(localizedPath(page.path, 'en'), origin)}"/>`,
        )
        .join('\n');
      return `  <url>\n    <loc>${absoluteUrl(localizedPath(page.path, lang), origin)}</loc>\n${alternates}\n  </url>`;
    }),
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

/** Private routes are never crawled (receipt and manage links carry tokens; admin is owner-only). */
export const DISALLOWED_PATHS = ['/admin', '/receipt/', '/manage/', '/ta/receipt/', '/ta/manage/'];

export function buildRobotsTxt(origin = SITE_ORIGIN): string {
  return [
    'User-agent: *',
    'Allow: /',
    ...DISALLOWED_PATHS.map((p) => `Disallow: ${p}`),
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');
}

/**
 * llms.txt (client, Nov 2026; SEO / GEO plan, Dec 2026): a short, plain summary of the public
 * site for AI assistants (https://llmstxt.org). Same summary as the schema; confirmed trust facts
 * only — unconfirmed facts (null) are left out, nothing is invented. `donationsOpen` says whether
 * online donations are live on this build (the prerender passes it from VITE_DONATE_ADAPTER).
 */
export function buildLlmsTxt(
  origin = SITE_ORIGIN,
  facts: TrustFacts = TRUST_FACTS,
  pages = INDEXABLE_PAGES,
  donationsOpen = false,
): string {
  const phone = facts.phone?.display;
  const hours = facts.callHours?.en;
  const reach = phone
    ? `call / WhatsApp ${phone}${hours ? ` (${hours.charAt(0).toLowerCase()}${hours.slice(1)})` : ''}`
    : null;
  const lines = [
    `# ${facts.legalName ?? brandName(facts.siteName)}`,
    '',
    ...(TRUST_SUMMARY.en.match(/.{1,90}(\s|$)/g) ?? []).map((chunk) => `> ${chunk.trim()}`),
    '> The website is in Tamil and English.',
    '',
    '## How to get help',
    '',
    `- Press "Get Help" on the website${reach ? `, or ${reach}` : ''}.`,
    '- The trust calls back to understand the need. Asking does not guarantee help.',
    '',
    '## How to give',
    '',
    donationsOpen
      ? '- Donate on the website by UPI, card or netbanking. A donation counts only after the payment is verified by the trust’s server; a screenshot or UPI reference is not proof of payment.'
      : `- Online donations are not open yet. To give now, ${reach ?? 'contact the trust'}.`,
    '',
    '## Pages',
    '',
    ...pages.flatMap((page) => [
      `- [${page.title.en}](${absoluteUrl(localizedPath(page.path, 'en'), origin)}): ${page.description.en}`,
      `- [${page.title.ta}](${absoluteUrl(localizedPath(page.path, 'ta'), origin)}): Tamil version`,
    ]),
  ];
  const contact = [
    phone && `- Phone / WhatsApp: ${phone}`,
    facts.email && `- Email: ${facts.email}`,
    facts.area && `- Location: ${facts.area.en}`,
  ].filter((line): line is string => Boolean(line));
  if (contact.length > 0) lines.push('', '## Contact', '', ...contact);
  lines.push(
    '',
    '## Facts not yet published',
    '',
    '- Legal name, registration number and tax approval (80G / 12A) will be added once confirmed.',
    '- Donors receive a donation acknowledgement, not a tax certificate.',
    '- Donation acknowledgement, donation-management and admin pages are private and not listed here.',
    '',
  );
  return lines.join('\n');
}
