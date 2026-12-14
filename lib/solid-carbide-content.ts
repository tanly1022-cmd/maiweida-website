import type { CatalogueSeries } from "./catalogue";

/** Summaries use only dimensions attached to the reviewed models in this family. */
export function solidCarbideSummary(series: CatalogueSeries) {
  if (series.category !== "solid-carbide" || !series.models.length) return undefined;
  const values = (label: string) => [...new Set(series.models.flatMap(model =>
    model.specifications?.filter(spec => spec.label === label).map(spec => spec.value) ?? []))];
  const diameters = series.models.map(model => {
    const value = model.specifications?.find(spec => /^Cutting diameter \((D|d1)\)$/.test(spec.label))?.value;
    return value?.match(/^\d+(?:\.\d+)? mm$/) ? parseFloat(value) : undefined;
  });
  const complete = diameters.every((value): value is number => value !== undefined);
  const diameter = complete
    ? `${Math.min(...diameters)}${Math.min(...diameters) === Math.max(...diameters) ? "" : `–${Math.max(...diameters)}`} mm`
    : undefined;
  const flutes = values("Flutes (Z)");
  const depths = values("Drilling depth ratio");
  const coolants = values("Coolant");
  const isDrill = series.subcategory === "Solid carbide drills";
  const geometry = ({ "Square end mills": "Square End Mills", "Ball-nose end mills": "Ball-Nose End Mills", "Corner-radius end mills": "Corner-Radius End Mills" } as Record<string, string>)[series.subcategory ?? ""];
  const aluminum = series.models.every(model => model.material === "Aluminum machining");
  const title = isDrill
    ? `${series.code} ${depths.join(" / ")} Solid Carbide Drills${coolants.length === 1 ? `, ${coolants[0]}` : ""}`
    : geometry ? `${series.code} ${flutes.length === 1 ? `${flutes[0]}-Flute ` : ""}Solid Carbide ${geometry}${aluminum ? " for Aluminum" : ""}` : series.name;
  const facts = [diameter ? `Cutting diameter ${diameter}` : undefined, flutes.length ? `${flutes.join(" / ")} flutes` : undefined, ...depths, ...coolants, `${series.models.length} model options`].filter((value): value is string => Boolean(value));
  const description = `${title}.${diameter ? ` Cutting diameters ${diameter}.` : ""} Compare ${series.models.length} model options, dimensions and drawings. Enquire with MAIVIDA.`;
  return { title, description, diameter, facts };
}
