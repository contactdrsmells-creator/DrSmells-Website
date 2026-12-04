/**
 * The certificates shown under Clinical Studies on the About page.
 * Edited under Admin → Site Settings → Certificates.
 */

export interface Certification {
  image: string;
  title: string;
  description: string;
}

export interface Certifications {
  enabled: boolean;
  heading: string;
  subheading: string;
  items: Certification[];
}

export const defaultCertifications: Certifications = {
  enabled: true,
  heading: "Dr.Smells Products Trust",
  subheading: "Certification & Laboratory Testing",
  items: [],
};

/** Only http(s) image links are kept, so nothing typed can become a script URL. */
export function safeImageUrl(url: unknown): string {
  const s = String(url || "").trim();
  return /^https:\/\//i.test(s) ? s : "";
}

export function withCertDefaults(raw: Partial<Certifications> | null | undefined): Certifications {
  const v = raw || {};
  return {
    enabled: v.enabled !== false,
    heading: String(v.heading ?? defaultCertifications.heading),
    subheading: String(v.subheading ?? defaultCertifications.subheading),
    items: Array.isArray(v.items)
      ? v.items.slice(0, 12).map((i) => ({
          image: safeImageUrl(i?.image),
          title: String(i?.title || ""),
          description: String(i?.description || ""),
        }))
      : [],
  };
}
