import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { catalogueIndex, catalogueRanges, catalogueUrl, type CatalogueSeries } from "../lib/catalogue";

const project = process.cwd();
const source: CatalogueSeries[] = JSON.parse(readFileSync("data/catalogue-series.json", "utf8"));
function preflight(cwd: string) {
  return spawnSync(process.execPath, [join(project, "node_modules/tsx/dist/cli.mjs"), join(project, "scripts/build-catalog-cards.ts")], {
    cwd, encoding: "utf8", timeout: 15_000,
  });
}

test("build preflight accepts the approved sparse catalogue and all seven real PDF paths", () => {
  assert.equal(source.filter(item => item.category === "solid-carbide" || item.category === "inserts").length, 0);
  assert.equal(source.filter(item => item.category === "tool-system").length, 2);
  const result = preflight(project);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /13 featured series, seven PDFs/);
});

test("allowing sparse ranges still rejects missing PDFs and changed or missing reviewed images", async t => {
  for (const failure of ["missing-pdf", "missing-image", "changed-image"] as const) {
    await t.test(failure, () => {
      const fixture = mkdtempSync(join(tmpdir(), "maivida-preflight-"));
      try {
        const put = (path: string, bytes: string | Buffer) => {
          const target = join(fixture, path);
          mkdirSync(dirname(target), { recursive: true });
          writeFileSync(target, bytes);
        };
        for (const file of ["catalogue-series.json", "catalogue-image-approvals.json"])
          put(`data/${file}`, readFileSync(join(project, "data", file)));
        for (const image of [...source.map(item => item.image), ...catalogueRanges.map(range => range.image)]) {
          const target = join(fixture, "public", image);
          mkdirSync(dirname(target), { recursive: true });
          copyFileSync(join(project, "public", image), target);
        }
        for (const url of [catalogueIndex.url, ...catalogueRanges.map(catalogueUrl)])
          put(join("public", url), "%PDF-1.7\n");
        const image = join(fixture, "public", source[0].image);
        if (failure === "missing-pdf") rmSync(join(fixture, "public", catalogueIndex.url));
        else if (failure === "missing-image") rmSync(image);
        else writeFileSync(image, "unreviewed replacement");
        const result = preflight(fixture);
        assert.equal(result.status, 1, result.stderr);
        assert.match(result.stderr, failure === "missing-pdf" ? /Missing catalogue:/
          : failure === "missing-image" ? /Missing series image:/ : /Changed reviewed image:/);
      } finally {
        assert.equal(dirname(resolve(fixture)), resolve(tmpdir()));
        rmSync(fixture, { recursive: true, force: true });
      }
    });
  }
});
