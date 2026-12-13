import "server-only";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import source from "@/data/catalogue-series.json";
import approvals from "@/data/catalogue-image-approvals.json";
import type { CatalogueSeries, RangeId } from "./catalogue";
import { selectApprovedCatalogueSeries } from "./catalogue-image-policy";

// Unreviewed, missing or changed images never publish product cards or model rows.
export function getCatalogueSeries(category: RangeId): CatalogueSeries[] {
  return selectApprovedCatalogueSeries(
    (source as CatalogueSeries[]).filter(series => series.category === category), approvals,
  ).filter(series => {
    const path = join(process.cwd(), "public", series.image);
    if (!existsSync(path)) return false;
    const review = approvals.find(item => item.series === series.code && item.image === series.image)!;
    if (createHash("sha256").update(readFileSync(path)).digest("hex") !== review.sha256) return false;
    return (review.technicalSheets ?? []).every(sheet => {
      const file = join(process.cwd(), "public", sheet.src);
      return existsSync(file) && createHash("sha256").update(readFileSync(file)).digest("hex") === sheet.sha256;
    });
  });
}

export function getAllCatalogueSeries(): CatalogueSeries[] {
  return [...new Set((source as CatalogueSeries[]).map(item => item.category))].flatMap(getCatalogueSeries);
}
