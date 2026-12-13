import type { CatalogueSeries } from "./catalogue";

/** Approval is manual and model-specific; a similar filename is not a match. */
export type CatalogueImageApproval = {
  series: string;
  image: string;
  sha256: string;
  width: number;
  height: number;
  approvedModels: string[];
  tableOnly?: boolean;
  technicalSheets?: { src: string; width: number; height: number; sha256: string }[];
  quality: {
    clear: boolean;
    watermarkFree: boolean;
    completeContour: boolean;
    consistentFraming: boolean;
    matchingSeries: boolean;
  };
};

/** Same-appearance variants may share a photograph, but must each be reviewed. */
export function selectApprovedCatalogueSeries(
  source: CatalogueSeries[], approvals: CatalogueImageApproval[],
): CatalogueSeries[] {
  return source.flatMap(item => {
    const matches = approvals.filter(review => review.series === item.code && review.image === item.image);
    if (matches.length !== 1) return [];
    const review = matches[0];
    const quality = review.quality;
    if (!quality?.clear || !quality.watermarkFree || !quality.completeContour
      || !quality.consistentFraming || !quality.matchingSeries
      || review.width !== 800 || review.height !== 600
      || !/^[a-f0-9]{64}$/.test(review.sha256)
      || !/^\/images\/series\/[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/.test(review.image)) return [];
    const sheets = item.technicalSheets ?? [];
    const sheetReviews = review.technicalSheets ?? [];
    if (sheets.length !== sheetReviews.length || sheets.some(sheet => {
      const matches = sheetReviews.filter(checked => checked.src === sheet.src);
      return matches.length !== 1 || !/^\/images\/specifications\/[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/.test(sheet.src)
        || !sheet.alt || sheet.width < 400 || sheet.height < 200
        || matches[0].width !== sheet.width || matches[0].height !== sheet.height
        || !/^[a-f0-9]{64}$/.test(matches[0].sha256);
    })) return [];
    if (item.specificationMode === "table")
      return review.tableOnly && item.models.length === 0 && sheets.length > 0 ? [item] : [];
    const models = item.models.filter(model => review.approvedModels.includes(model.model));
    return models.length ? [{ ...item, models }] : [];
  });
}
