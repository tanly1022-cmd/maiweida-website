import { rangePath, type CatalogueModel, type CatalogueSeries } from "./catalogue";

export function seriesSlug(code: string): string {
  return code.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
export function seriesPath(series: Pick<CatalogueSeries, "category" | "code">): string {
  return `${rangePath(series.category)}${seriesSlug(series.code)}/`;
}
export function modelEnquiryPath(model: string, grade = ""): string {
  return `/contact/?model=${encodeURIComponent(model + (grade ? ` / Grade: ${grade}` : ""))}`;
}
export function selectedGrade(model: CatalogueModel, requested = ""): string {
  return model.grades?.includes(requested) ? requested : model.grades?.[0] ?? "";
}
export function seriesSchema(series: CatalogueSeries, origin: string) {
  return {
    "@context": "https://schema.org", "@type": "ProductGroup",
    name: series.name, description: series.description, productGroupID: series.code,
    url: origin + seriesPath(series), image: origin + series.image,
    brand: { "@type": "Brand", name: "MAIVIDA" },
    ...(series.models.length ? { variesBy: ["https://schema.org/model"] } : {}),
    ...(series.models.length ? { hasVariant: series.models.map(model => ({
      "@type": "Product", name: model.model, model: model.model,
      description: `${model.dimensions}. ${model.material}.`, image: origin + series.image,
      additionalProperty: (model.specifications ?? [{ label: "Dimensions", value: model.dimensions }]).map(spec => ({
        "@type": "PropertyValue", name: spec.label, value: spec.value,
      })),
    })) } : {}),
  };
}
