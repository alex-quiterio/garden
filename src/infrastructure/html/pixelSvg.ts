import { FLAG_CLOTH, FLAG_POLE, PLANT_SPRITES, type PlantKind } from "@domain/pixel";

const CLASS: Record<string, string> = {
  S: "px-s",
  L: "px-l",
  P: "px-p",
  C: "px-c",
  R: "px-r",
  W: "px-w",
  D: "px-d",
};

/** A pixel plant as inline SVG; colours come from CSS so it follows day, night and season. */
export function plantSvg(kind: PlantKind): string {
  const rows = PLANT_SPRITES[kind];
  const w = rows[0]?.length ?? 0;
  let rects = "";
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const cls = CLASS[row[x] ?? "."];
      if (cls) rects += `<rect class="${cls}" x="${x}" y="${y}" width="1" height="1"/>`;
    }
  });
  return `<svg class="plant-svg plant-${kind}" viewBox="0 0 ${w} ${rows.length}" width="${w * 3}" height="${rows.length * 3}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}

/** A little pirate flag on a pole, as inline SVG. The cloth is its own group, so CSS can make it flutter. */
export function flagSvg(): string {
  const bones = FLAG_CLOTH.flatMap((row, y) =>
    [...row].flatMap((c, x) => (c === "B" ? [`<rect class="flag-bone" x="${x + 2}" y="${y + 1}" width="1" height="1"/>`] : [])),
  ).join("");
  const w = 2 + (FLAG_CLOTH[0]?.length ?? 0) + 1;
  const h = FLAG_CLOTH.length + 2;
  return `<svg class="flag-svg" viewBox="0 0 ${w} ${FLAG_POLE}" width="${w * 4}" height="${FLAG_POLE * 4}" shape-rendering="crispEdges" aria-hidden="true">
<rect class="flag-pole" x="0" y="0" width="1" height="${FLAG_POLE}"/>
<g class="flag-cloth"><rect class="flag-edge" x="1" y="0" width="${w - 1}" height="${h}"/><rect class="flag-black" x="2" y="1" width="${w - 3}" height="${h - 2}"/>${bones}</g>
</svg>`;
}
