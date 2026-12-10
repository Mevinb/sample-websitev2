// Client logo lookup for the testimonial dial and the logo marquee.
// Logos are square JPGs in src/assets/clients/<logo>.jpg, designed to be cropped to a circle ("coin").
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/clients/*.jpg', { eager: true });

export function clientLogo(key: string): ImageMetadata {
  const hit = files[`/src/assets/clients/${key}.jpg`];
  if (!hit) throw new Error(`Missing client logo: src/assets/clients/${key}.jpg`);
  return hit.default;
}

type Named = { name: string | null; category: string };

/** Display name. When the brand name isn't confirmed yet, fall back to the category (never invent a name). */
export const clientName = (s: Named) => s.name ?? `${s.category} client`;

/** Short label for compact places (marquee): brand name, or just the category. */
export const clientShortName = (s: Named) => s.name ?? s.category;

/** Image alt text: brand name (or category) + " logo". */
export const clientAlt = (s: Named) => `${s.name ?? s.category} logo`;
