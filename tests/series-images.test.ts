import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { catalogueRanges, catalogueRows, filterCatalogueRows, type CatalogueSeries } from "../lib/catalogue";
import { selectApprovedCatalogueSeries, type CatalogueImageApproval } from "../lib/catalogue-image-policy";

const series: CatalogueSeries[] = JSON.parse(readFileSync("data/catalogue-series.json", "utf8"));
const approvals: CatalogueImageApproval[] = JSON.parse(readFileSync("data/catalogue-image-approvals.json", "utf8"));
type ImageSource = {
  series: string; image: string; sourcePage: string; sourceImage: string;
  sourceTitle: string; sourceSize: number[]; crop: number[]; scale: number;
  width: number; height: number; sha256: string; bytes: number;
  extraction?: "embedded-image"; originalPdfPage?: number; pdfBounds?: number[];
};
const manifest: ImageSource[] = JSON.parse(readFileSync("tests/fixtures/series-images.json", "utf8"));

test("six catalogue ranges remain, with only reviewed product families individually listed", () => {
  assert.equal(catalogueRanges.length, 6);
  assert.deepEqual(new Set(series.map(item => item.category)), new Set(["holemaking", "milling", "turning", "tool-system", "inserts", "solid-carbide"]));
  assert.equal(series.length, 389);
  assert.equal(catalogueRows(series).length, 2438);
  assert.equal(new Set(series.map(item => item.code)).size, series.length);
  for (const item of series) {
    assert.ok(existsSync(join("public", item.image)), item.image);
    assert.ok(item.models.length > 0 || (item.specificationMode === "table" && item.technicalSheets?.length), item.code);
    assert.equal(new Set(item.models.map(model => model.model)).size, item.models.length);
    if (item.pdfPage !== undefined) assert.ok(item.pdfPage > 0 && item.printedPages);
    else assert.ok(item.specificationMode === "table" || item.code === "RDMT-TN");
    for (const model of item.models) assert.ok(model.dimensions && model.material, model.model);
  }
});

test("refreshed images use model-based filenames and match their reviewed source manifest", () => {
  assert.ok(manifest.length > 0);
  assert.equal(new Set(manifest.map(item => item.image)).size, manifest.length);
  for (const item of manifest) {
    assert.equal(series.find(row => row.code === item.series)?.image, item.image);
    assert.match(item.image, /^\/images\/series\/[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/);
    assert.doesNotMatch(item.image, /sant|jgcarbide|supplier|item-\d/);
    assert.match(item.sourcePage, /^(?:https:\/\/www\.(?:hnsant|jgcarbide)\.com\/product\/\d+\.html|https:\/\/en\.hnsant\.com\/.*|catalogue:jinggong-cnc-2025-2026|catalogue:solid-carbide-end-mills-drills)$/);
    if (item.sourceImage.startsWith("https://")) assert.equal(new URL(item.sourceImage).protocol, "https:");
    else assert.match(item.sourceImage, /^page-\d+-(?:thumbnail|object-\d+)$/);
    const bytes = readFileSync(join("public", item.image));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), item.sha256);
    assert.equal(bytes.byteLength, item.bytes);
    assert.ok(item.bytes < 150_000, item.image);
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
  }
});

test("reviewed crops preserve source bounds and record honest catalogue-native scaling", () => {
  for (const item of manifest) {
    const [left, top, right, bottom] = item.crop;
    assert.ok(left >= 0 && top >= 0 && right <= item.sourceSize[0] && bottom <= item.sourceSize[1]);
    assert.ok(right > left && bottom > top);
    assert.ok(item.scale > 0 && Number.isFinite(item.scale), item.series);
    assert.equal(item.width / item.height, 4 / 3);
    if (item.extraction === "embedded-image") {
      assert.match(item.sourceImage, /^page-\d+-object-\d+$/);
      assert.ok(item.originalPdfPage && item.pdfBounds?.length === 4);
      assert.ok(item.sourceSize[0] > 0 && item.sourceSize[1] > 0);
      const expectedScale = item.sourcePage === "catalogue:solid-carbide-end-mills-drills"
        ? 640 / (right - left) : Math.min(470 / (right - left), 420 / (bottom - top));
      assert.ok(Math.abs(item.scale - expectedScale) < 0.00001);
    } else {
      assert.ok(item.scale <= 1, item.series);
      assert.ok(item.sourceSize[0] >= 750, item.series);
    }
  }
});

test("unmatched low-resolution families are not advertised in the featured selection", () => {
  for (const code of ["UD50", "AC01", "AF05", "DIN69871-ER", "CAT-ER", "BT-MTA"])
    assert.ok(!series.some(item => item.code === code), code);
  assert.equal(series.filter(item => item.category === "milling").length, 59);
  for (const code of ["AF01", "AF02", "AF03", "AF04", "AF06", "PE14"]) assert.ok(series.some(item => item.code === code));
});

test("catalogue dimensions match the selected AF06 insert size and BT holder connection", () => {
  const af06 = series.find(item => item.code === "AF06")!;
  assert.ok(af06.models.every(model => model.model.startsWith("AF06.08")));
  assert.equal(af06.models.find(model => model.model === "AF06.08A22.063.05")?.dimensions, "D 63 / bore 22 / H 40 / ap 5 mm; 5 teeth");
  const er = series.find(item => item.code === "BT-ER")!;
  assert.ok(er.models.some(model => model.model === "BT40-ER25-60"));
  const fmb = series.find(item => item.code === "BT-FMB")!;
  assert.ok(fmb.models.every(model => model.model.includes("-FMB")));
  assert.equal(fmb.pdfPage, 10);
  assert.equal(fmb.printedPages, "294");
});

test("only exact reviewed tool and insert families are listed", () => {
  assert.equal(series.filter(item => item.category === "solid-carbide").length, 32);
  for (const code of ["SD Drills", "CNMG", "DNMG", "WNMG", "CCMT"])
    assert.ok(!series.some(item => item.code === code), code);
  assert.equal(series.filter(item => item.category === "inserts").length, 167);
  assert.equal(catalogueRows(series.filter(item => item.category === "inserts")).length, 514);
  assert.equal(new Set(series.filter(item => item.category === "inserts").map(item => item.subcategory)).size, 7);
  assert.equal(series.filter(item => item.category === "solid-carbide" && item.code.startsWith("SG-")).length, 9);
});

test("every listed photograph and model has one explicit approval matching the source manifest", () => {
  assert.equal(approvals.length, series.length);
  assert.equal(manifest.length, series.length);
  for (const item of series) {
    const reviews = approvals.filter(review => review.series === item.code && review.image === item.image);
    assert.equal(reviews.length, 1, item.code);
    const review = reviews[0];
    const original = manifest.find(photo => photo.series === item.code)!;
    assert.ok(original, item.code);
    assert.equal(review.sha256, original.sha256);
    assert.equal(review.width, 800);
    assert.equal(review.height, 600);
    assert.deepEqual(review.approvedModels, item.models.map(model => model.model));
    assert.deepEqual(Object.values(review.quality), [true, true, true, true, true]);
  }
  assert.deepEqual(selectApprovedCatalogueSeries(series, approvals), series);
});

test("a missing approval or mismatched series or image prevents listing", () => {
  const item = series.find(item => item.models.length > 0)!;
  const review = approvals.find(review => review.series === item.code)!;
  assert.deepEqual(selectApprovedCatalogueSeries([item], []), []);
  assert.deepEqual(selectApprovedCatalogueSeries([item], [{ ...review, series: "unmatched" }]), []);
  assert.deepEqual(selectApprovedCatalogueSeries([item], [{ ...review, image: "/images/series/unmatched.webp" }]), []);
});

for (const flag of ["clear", "watermarkFree", "completeContour", "consistentFraming", "matchingSeries"] as const) {
  test(`a photograph failing ${flag} is not listed`, () => {
    const item = series.find(item => item.models.length > 0)!;
    const review = approvals.find(review => review.series === item.code)!;
    const rejected = { ...review, quality: { ...review.quality, [flag]: false } };
    assert.deepEqual(selectApprovedCatalogueSeries([item], [rejected]), []);
  });
}

test("missing quality review, invalid image size, checksum or filename prevents listing", () => {
  const item = series.find(item => item.models.length > 0)!;
  const review = approvals.find(review => review.series === item.code)!;
  const invalidReviews: CatalogueImageApproval[] = [
    { ...review, quality: undefined as unknown as CatalogueImageApproval["quality"] },
    { ...review, width: 1600 },
    { ...review, height: 450 },
    { ...review, sha256: "not-reviewed" },
    { ...review, sha256: "a".repeat(63) },
  ];
  for (const invalid of invalidReviews) assert.deepEqual(selectApprovedCatalogueSeries([item], [invalid]), []);
  for (const image of ["https://example.com/photo.webp", "/images/series/Unreviewed Photo.webp", "/images/series/../photo.webp", "/images/series/photo.jpg"])
    assert.deepEqual(selectApprovedCatalogueSeries([{ ...item, image }], [{ ...review, image }]), []);
});

test("conflicting duplicate image approvals prevent listing", () => {
  const item = series.find(item => item.models.length > 0)!;
  const review = approvals.find(review => review.series === item.code)!;
  assert.deepEqual(selectApprovedCatalogueSeries([item], [review, { ...review }]), []);
});

test("new unreviewed models stay out of a previously approved series", () => {
  const item = series.find(item => item.models.length > 0)!;
  const review = approvals.find(review => review.series === item.code)!;
  const unreviewed = { ...item.models[0], model: "UNREVIEWED-MODEL" };
  assert.deepEqual(selectApprovedCatalogueSeries([{ ...item, models: [...item.models, unreviewed] }], [review]), [item]);
  assert.deepEqual(selectApprovedCatalogueSeries([{ ...item, models: [unreviewed] }], [review]), []);
});

test("reviewed same-appearance variants share one series photo without duplicate cards", () => {
  const item = series.find(item => item.models.length > 1)!;
  const review = approvals.find(review => review.series === item.code)!;
  const selected = selectApprovedCatalogueSeries([item], [review]);
  assert.equal(selected.length, 1);
  assert.ok(selected[0].models.length > 1);
  assert.equal(selected[0].image, item.image);
  assert.deepEqual(catalogueRows(selected), catalogueRows([item]));
});

test("unlisted ranges retain their routes and enquiry, without empty product grids or selectors", () => {
  for (const id of ["solid-carbide", "inserts"])
    assert.ok(existsSync(`app/products/${id}/page.tsx`));
  const component = readFileSync("components/catalogue-range.tsx", "utf8");
  assert.match(component, /hasSeries \? <>/);
  assert.match(component, /No models currently listed/);
  assert.match(component, /Catalogue reference/);
  assert.match(component, /id="range-enquiry"/);
  const index = readFileSync("app/products/page.tsx", "utf8");
  assert.match(index, /No individual models currently listed/);
  assert.match(index, /getCatalogueSeries\(range.id\)/);
});

test("selected models remain searchable, while image captions do not claim every photo is a catalogue extraction", () => {
  const rows = catalogueRows(series);
  for (const row of rows) assert.ok(filterCatalogueRows(rows, row.model).some(found => found.model === row.model));
  const component = readFileSync("components/catalogue-range.tsx", "utf8");
  assert.doesNotMatch(component, /extracted from catalogue/);
  assert.match(readFileSync("components/catalogue-product-card.tsx", "utf8"), /series reference image/);
  assert.match(component, /photographed model may differ/);
  assert.match(readFileSync("components/catalogue-product-card.tsx", "utf8"), /object-contain/);
});
