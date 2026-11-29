import { cp, mkdir, rm } from "node:fs/promises";
import { composePage } from "@application/composePage";
import { alexProfileSource } from "@infrastructure/content/alexProfile";
import { alexProfileSourcePt } from "@infrastructure/content/alexProfilePt";
import { UI } from "@infrastructure/content/ui";
import { renderPage } from "@infrastructure/html/renderPage";

const root = `${import.meta.dir}/../../..`;
const dist = `${root}/dist`;

export async function build(): Promise<void> {
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });

  await cp(`${import.meta.dir}/styles`, `${dist}/styles`, { recursive: true });

  const result = await Bun.build({
    entrypoints: [`${import.meta.dir}/client/main.ts`],
    outdir: dist,
    target: "browser",
    minify: true,
  });
  if (!result.success) {
    for (const log of result.logs) console.error(log);
    throw new Error("client bundle failed");
  }

  // A short hash of the stylesheets and the bundle, so browsers fetch fresh copies after every deploy.
  const assets = [...new Bun.Glob("**/*.{css,js}").scanSync({ cwd: dist })].sort();
  let hash = 0n;
  for (const file of assets) hash = Bun.hash(`${file}:${await Bun.file(`${dist}/${file}`).text()}`, hash) as bigint;
  const version = hash.toString(36).slice(0, 8);

  // What a first visit downloads besides the page itself: every stylesheet, the bundle and the font, compressed as a static host serves them.
  const gzipped = async (file: string) => Bun.gzipSync(new Uint8Array(await Bun.file(file).arrayBuffer())).length;
  let shared = 0;
  for (const file of assets) shared += await gzipped(`${dist}/${file}`);
  for (const font of new Bun.Glob("**/*.woff2").scanSync({ cwd: dist })) shared += Bun.file(`${dist}/${font}`).size;
  /** Renders a page whose footer quotes its own first-visit size: render once to measure the HTML, then again with the total. */
  const withFootprint = (render: (bytes: number) => string) => {
    const html = render(shared);
    return render(shared + Bun.gzipSync(new TextEncoder().encode(html)).length);
  };

  // English at the root, Portuguese one folder down; each page links to the other.
  const en = composePage(alexProfileSource, "en");
  await Bun.write(`${dist}/index.html`, withFootprint((bytes) => renderPage(en, { timeZone: en.profile.timeZone, ui: UI.en, version, urls: { en: "./", pt: "pt/" }, firstVisitBytes: bytes })));
  const pt = composePage(alexProfileSourcePt, "pt");
  await mkdir(`${dist}/pt`, { recursive: true });
  await Bun.write(`${dist}/pt/index.html`, withFootprint((bytes) => renderPage(pt, { timeZone: pt.profile.timeZone, ui: UI.pt, version, base: "../", urls: { en: "../", pt: "./" }, firstVisitBytes: bytes })));
}

if (import.meta.main) {
  await build();
  console.log("built → dist/");
}
