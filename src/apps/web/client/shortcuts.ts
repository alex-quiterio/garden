/**
 * Letter keys jump to the section with that letter, as printed before each heading: a → what i bring,
 * b → selected work, and so on, including sections left out of the menu.
 */
export function trackShortcuts(): void {
  const targets = new Map<string, HTMLElement>();
  for (const section of document.querySelectorAll<HTMLElement>("section.section[id]")) {
    const letter = section.querySelector("h2 .letter")?.textContent?.replace(".", "").trim().toLowerCase();
    if (letter && letter.length === 1) targets.set(letter, section);
  }

  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.repeat || e.defaultPrevented) return;
    const el = e.target as HTMLElement | null;
    if (el && (el.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName))) return;
    const section = targets.get(e.key.toLowerCase());
    if (!section) return;
    e.preventDefault();
    // Smooth or instant follows the stylesheet, which turns smoothing off for reduced motion.
    section.scrollIntoView({ block: "start" });
    history.replaceState(null, "", `#${section.id}`);
    // Move focus to the heading so a screen reader announces where the jump landed.
    const heading = section.querySelector<HTMLElement>("h2");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  });
}
