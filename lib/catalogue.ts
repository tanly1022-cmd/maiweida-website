/** Public catalogue structure. Book numbers are stable, not inferred from product counts. */
export const CATALOGUE_PATH = "/catalogue/";
export const catalogueIndex = {
  number: "00", title: "Catalogue Index", pages: 3,
  url: "/catalogue/Maivida_Catalogue_00_Index.pdf",
};

export const catalogueRanges = [
  { id: "solid-carbide", number: "01", title: "Solid Carbide", chinese: "立铣刀及钻头", heading: "Solid carbide end mills & drills", pages: 40, contentPages: 40,
    filename: "Maivida_Catalogue_01_EndMills_Drills.pdf", image: "/images/range-covers/solid-carbide-tools-cover.webp",
    description: "Square, ball-nose and corner-radius end mills, plus solid carbide drills. Start with the geometry and dimensions your job needs.",
    positioning: "Choose a cutting geometry first, then compare the shank, reach and cutting diameter against the same catalogue row." },
  { id: "holemaking", number: "02", title: "Holemaking", chinese: "孔加工刀具", heading: "Holemaking tools", pages: 22, contentPages: 20,
    filename: "Maivida_Catalogue_02_Holemaking.pdf", image: "/images/range-covers/indexable-u-drills-cover.webp",
    description: "Indexable U drills and holemaking tools, with body dimensions and insert references in one book.",
    positioning: "Compare indexable drill bodies and boring tools by diameter, connection and overall length; confirm the insert and coolant setup in the matching model table." },
  { id: "milling", number: "03", title: "Milling", chinese: "铣削刀具", heading: "Indexable milling tools", pages: 70, contentPages: 68,
    filename: "Maivida_Catalogue_03_Milling.pdf", image: "/images/range-covers/indexable-milling-tools-cover.webp",
    description: "Indexable cutters for facing, shoulders, profiles and other milling operations.",
    positioning: "Match the cutter body, mounting bore and tooth count to the operation; select the ISO standard inserts for your workpiece separately." },
  { id: "turning", number: "04", title: "Turning", chinese: "车削刀具", heading: "Turning tools & holders", pages: 53, contentPages: 51,
    filename: "Maivida_Catalogue_04_Turning.pdf", image: "/images/range-covers/turning-tools-cover.webp",
    description: "External and internal turning holders, threading tools and grooving tools.",
    positioning: "Check the holder hand, approach angle and shank size together, then confirm the ISO standard insert geometry for the cut." },
  { id: "inserts", number: "05", title: "Inserts", chinese: "切削刀片", heading: "Carbide cutting inserts", pages: 78, contentPages: 78,
    filename: "Maivida_Catalogue_05_Inserts.pdf", image: "/images/range-covers/carbide-inserts-cover.webp",
    description: "Insert geometries, chipbreakers and grade references for turning, milling and holemaking.",
    positioning: "Keep the geometry, chipbreaker and grade tied to the selected model; share the workpiece and cutting conditions before choosing a grade." },
  { id: "tool-system", number: "06", title: "Tool System", chinese: "工具系统", heading: "Toolholding systems", pages: 30, contentPages: 28,
    filename: "Maivida_Catalogue_06_Tool_System.pdf", image: "/images/range-covers/toolholding-systems-cover.webp",
    description: "Toolholders, arbors and adapters organised by connection and clamping type.",
    positioning: "Start with the machine connection, then check the clamping size, projection and coolant requirements against the holder drawing." },
] as const;

export type CatalogueRange = (typeof catalogueRanges)[number];
export type RangeId = CatalogueRange["id"];
export function rangePath(id: string): string { return `/products/${id}/`; }
export function catalogueUrl(range: Pick<CatalogueRange, "filename">): string { return `/catalogue/${range.filename}`; }
export function getCatalogueRange(id: string) { return catalogueRanges.find(range => range.id === id); }
export function catalogueEnquiryHref(category: string, model?: string): string {
  const subject = `${category} enquiry${model ? ` - ${model}` : ""}`;
  const body = `Category: ${category}\nModel / series: ${model ?? ""}\nWorkpiece material:\nMachine / interface:\nQuantity:\nDelivery destination:\n\nPlease attach your drawing or specification.`;
  return `mailto:sales@maivida.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export type CatalogueModel = {
  model: string; dimensions: string; material: string; grades?: string[];
  specifications?: { label: string; value: string }[];
  gradeRecommendations?: { grade: string; recommendation: "main" | "general" | "available" }[];
};
export type CatalogueSeries = {
  category: RangeId; code: string; name: string; description: string; image: string;
  subcategory?: string;
  specificationMode?: "table";
  technicalSheets?: { src: string; width: number; height: number; alt: string }[];
  pdfPage?: number; printedPages?: string; models: CatalogueModel[];
};
export type CatalogueRow = CatalogueModel & { series: string; pdfPage?: number; printedPages?: string };
export function catalogueRows(series: CatalogueSeries[]): CatalogueRow[] {
  return series.flatMap(item => item.models.map(model => ({ ...model, series: item.code, pdfPage: item.pdfPage, printedPages: item.printedPages })));
}
export function filterCatalogueRows(rows: CatalogueRow[], query = "", series = "", material = ""): CatalogueRow[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter(row => (!series || row.series === series) && (!material || row.material === material) && terms.every(term =>
    [row.series, row.model, row.dimensions, row.material, ...(row.grades ?? [])].join(" ").toLowerCase().includes(term)));
}
