export type Locale = "en" | "pt";

/** The words the page itself uses (labels, alt text, button names), as opposed to the profile's own content. */
export interface Ui {
  /** Value of the html lang attribute, and of og:locale. */
  htmlLang: string;
  ogLocale: string;
  sectionsNav: string;
  modeSwitch: string;
  day: string;
  night: string;
  atAGlance: string;
  elsewhere: string;
  cardSource: string;
  cardOpen: string;
  cardPrivate: string;
  showRules: string;
  sceneTop: string;
  sceneMid: string;
  /** The link to the other language: its short label, its accessible name, and the language it opens. */
  switchLabel: string;
  switchAria: string;
  switchLang: string;
  /** Footer energy note. Placeholders: {kb}, {wh}, {mg}, {sec}. Shown before the visit is measured, or without scripts. */
  energyFirst: string;
  /** The same, for what this visit actually moved. */
  energyLive: string;
  /** When nearly everything came from the browser's cache: quotes the first-visit figures. */
  energyCached: string;
  energyMethod: string;
  /** Tooltip on a menu link: "press {key}". */
  shortcutTitle: string;
  /** Footer tip: placeholders {first} and {last} are the first and last section letters. */
  shortcutsHint: string;
}
