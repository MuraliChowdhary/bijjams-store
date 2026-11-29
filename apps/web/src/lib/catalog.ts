export interface CategoryMeta {
  slug: string;
  name: string;
  description: string;
}

export interface ConcernMeta {
  slug: string;
  name: string;
  description: string;
}

export const ORGANIC_CATEGORIES: CategoryMeta[] = [
  {
    slug: 'a2-ghee-oils',
    name: 'A2 Ghee & Oils',
    description:
      'Cultured Bilona A2 Gir Cow ghee and cold-pressed wood-ghani oils, lab-tested for purity.',
  },
  {
    slug: 'heritage-grains-flours',
    name: 'Heritage Grains & Flours',
    description:
      'Stoneground Khapli Emmer wheat, sprouted ragi, and heirloom millets from regenerative farms.',
  },
  {
    slug: 'raw-honey-preserves',
    name: 'Raw Honey & Preserves',
    description:
      'Unheated multifloral wild forest honey and sun-cooked Chaitri rose gulkand.',
  },
];

export const ORGANIC_CONCERNS: ConcernMeta[] = [
  {
    slug: 'low-gi',
    name: 'Low GI',
    description:
      'Slow-releasing ancient grains and sprouted millet flours for balanced daily glycemic response.',
  },
  {
    slug: 'digestive',
    name: 'Digestive',
    description:
      'Gut-friendly fermented A2 ghee, sprouted flours, and sun-cooked rose preserves.',
  },
  {
    slug: 'immunity',
    name: 'Immunity',
    description:
      'Antioxidant-rich wild forest honey and nutrient-dense cultured ghee for year-round vitality.',
  },
];

export const ECO_CATEGORIES: CategoryMeta[] = [
  {
    slug: 'otc-botanicals',
    name: 'OTC Botanicals',
    description:
      'Clinically standardized over-the-counter adaptogens and digestive formulations.',
  },
  {
    slug: 'rx-formulations',
    name: 'Rx Formulations',
    description:
      'Prescription-grade Ayurvedic medicines dispensed with licensed pharmacist review and FEFO batch tracking.',
  },
];

export const ECO_CONCERNS: Array<ConcernMeta & { keyword: string }> = [
  {
    slug: 'stress-vitality',
    name: 'Stress & Vitality',
    keyword: 'ashwagandha',
    description: 'Standardized adaptogenic root extracts for resilience and daily recovery.',
  },
  {
    slug: 'digestive-care',
    name: 'Digestive Care',
    keyword: 'triphala',
    description: 'Gentle botanical formulations for gut motility and overnight digestive balance.',
  },
  {
    slug: 'liver-support',
    name: 'Liver Support',
    keyword: 'liver',
    description: 'Clinical hepatoprotective syrups tracked down to every FEFO manufacturing batch.',
  },
  {
    slug: 'joint-relief',
    name: 'Joint Relief',
    keyword: 'joint',
    description: 'Targeted anti-inflammatory botanical formulations for joint comfort and mobility.',
  },
];

export function resolveOrganicCategoryBySlug(slug: string): CategoryMeta | undefined {
  const normalized = slug.toLowerCase();
  return ORGANIC_CATEGORIES.find(
    (c) => c.slug === normalized || c.name.toLowerCase() === normalized
  );
}

export function resolveOrganicConcernBySlug(slug: string): ConcernMeta | undefined {
  const normalized = slug.toLowerCase();
  return ORGANIC_CONCERNS.find(
    (c) => c.slug === normalized || c.name.toLowerCase() === normalized
  );
}

export function resolveEcoCategoryBySlug(slug: string): CategoryMeta | undefined {
  const normalized = slug.toLowerCase();
  return ECO_CATEGORIES.find((c) => c.slug === normalized);
}

export function resolveEcoConcernBySlug(slug: string) {
  const normalized = slug.toLowerCase();
  return ECO_CONCERNS.find((c) => c.slug === normalized);
}
