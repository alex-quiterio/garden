import { cp, mkdir, rm } from "node:fs/promises";
import { composePage } from "@application/composePage";
import { alexProfileSource } from "@infrastructure/content/alexProfile";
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

  const page = composePage(alexProfileSource);
  await Bun.write(`${dist}/index.html`, renderPage(page, { timeZone: page.profile.timeZone, version }));
}

if (import.meta.main) {
  await build();
  console.log("built → dist/");
}
