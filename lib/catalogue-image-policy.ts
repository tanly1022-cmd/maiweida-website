import type { CatalogueSeries } from "./catalogue";

/** Approval is manual and model-specific; a similar filename is not a match. */
export type CatalogueImageApproval = {
  series: string;
  image: string;
  sha256: string;
  width: number;
  height: number;
  approvedModels: string[];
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
    const models = item.models.filter(model => review.approvedModels.includes(model.model));
    return models.length ? [{ ...item, models }] : [];
  });
}
