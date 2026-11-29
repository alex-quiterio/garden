import type { Locale } from "@domain/locale";
import type { Entry, Epigraph, Profile } from "@domain/profile";

export interface PageSection {
  id: string;
  letter: string;
  title: string;
  intro?: string;
  epigraph?: Epigraph;
  layout: "garden" | "cards";
  inMenu: boolean;
  entries: Entry[];
}

export interface PageModel {
  locale: Locale;
  /** The browser tab: the person's name and the site's. */
  documentTitle: string;
  /** What link previews show: who this is and what they do. */
  shareTitle: string;
  description: string;
  profile: Profile;
  sections: PageSection[];
}

export interface ProfileSource {
  load(): Profile;
}

const LETTERS = "abcdefghijklmnopqrstuvwxyz";

/** Use case: turn a profile into the page the visitor reads, lettering each section. */
export function composePage(source: ProfileSource, locale: Locale = "en"): PageModel {
  const profile = source.load();
  return {
    locale,
    documentTitle: `${profile.name} · garden`,
    shareTitle: `${profile.name} · ${profile.role}`,
    description: profile.headline,
    profile,
    sections: profile.sections.map((section, i) => ({
      ...section,
      layout: section.layout ?? "garden",
      inMenu: section.inMenu ?? true,
      letter: LETTERS[i] ?? String(i + 1),
    })),
  };
}
