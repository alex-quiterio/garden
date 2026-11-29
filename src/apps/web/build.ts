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

  // English at the root, Portuguese one folder down; each page links to the other.
  const en = composePage(alexProfileSource, "en");
  await Bun.write(`${dist}/index.html`, renderPage(en, { timeZone: en.profile.timeZone, ui: UI.en, version, urls: { en: "./", pt: "pt/" } }));
  const pt = composePage(alexProfileSourcePt, "pt");
  await mkdir(`${dist}/pt`, { recursive: true });
  await Bun.write(`${dist}/pt/index.html`, renderPage(pt, { timeZone: pt.profile.timeZone, ui: UI.pt, version, base: "../", urls: { en: "../", pt: "./" } }));
}

if (import.meta.main) {
  await build();
  console.log("built → dist/");
}
