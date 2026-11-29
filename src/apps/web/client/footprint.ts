import { describeFootprint, footprint } from "@domain/footprint";

/** Below this, the visit came from the browser's cache: only small revalidation headers crossed the network. */
const CACHED_BYTES = 2000;

/**
 * Replaces the footer's first-visit estimate with what this visit actually moved over the network,
 * summed from the browser's own resource timings, and keeps it current as late files arrive.
 */
export function trackFootprint(): void {
  const el = document.getElementById("energy");
  if (!el || typeof PerformanceObserver === "undefined") return;
  const lang = document.documentElement.lang;
  const first = Number(el.dataset.first);
  const live = el.dataset.live ?? "";
  const cached = el.dataset.cached ?? "";

  const measure = () => {
    const entries = [...performance.getEntriesByType("navigation"), ...performance.getEntriesByType("resource")] as PerformanceResourceTiming[];
    // Browsers that don't report transfer sizes leave the build-time estimate in place.
    if (!entries.length || entries.some((e) => typeof e.transferSize !== "number")) return;
    const bytes = entries.reduce((sum, e) => sum + e.transferSize, 0);
    el.textContent = bytes < CACHED_BYTES ? describeFootprint(cached, footprint(first), lang) : describeFootprint(live, footprint(bytes), lang);
  };

  new PerformanceObserver(measure).observe({ type: "resource", buffered: true });
  if (document.readyState === "complete") measure();
  else window.addEventListener("load", measure, { once: true });
}
