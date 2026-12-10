export const aboutParagraphs = [
  "Maivida Cutting Tools Co., Ltd. is a cutting tool supplier based in Zhuzhou, China. We work with distributors, machining workshops and industrial buyers outside China.",
  "Our range follows six catalogues: solid carbide end mills and drills, holemaking, indexable milling, turning, cutting inserts and toolholding systems. Model numbers, dimensions and grade references come from the corresponding catalogue.",
  "Our three starting points are solid carbide tools, indexable U drills and custom tooling. We organise production with partner workshops and check orders before shipment. Small trial quantities can be discussed against the selected model or drawing.",
  "Send your workpiece material, machine details, quantity and drawing or model number. We aim to reply within 24 hours; a custom quotation may need a few more technical details first.",
];
export const drawingEmailHref = "mailto:sales@maivida.com?subject=Tooling%20drawing%20enquiry&body=Please%20find%20my%20drawing%20attached.%0A%0AMachine%20interface%3A%0AWorkpiece%20material%3A%0AQuantity%3A%0ARequired%20delivery%20date%3A";
export const productLines = [
  { id: "solid-carbide", title: "Solid Carbide End Mills & Drills", description: "Choose the geometry and dimensions for your workpiece. We confirm the grade, coating and inspection requirements before the order.", href: "/products/solid-carbide/", image: "/images/range-covers/solid-carbide-tools-cover.webp", alt: "A selection of solid carbide end mills with different cutting geometries" },
  { id: "u-drills", title: "U-Drills (Indexable)", description: "Compare UD20 through UD50 drill bodies. Send the diameter, depth and insert reference so we can check fit and lead time.", href: "/products/holemaking/", image: "/images/range-covers/indexable-u-drills-cover.webp", alt: "A selection of indexable U drill bodies in different lengths and diameters" },
  { id: "custom", title: "Custom Tooling", description: "Send a drawing or sample brief for inserts and special geometries. Small batches are welcome; feasibility comes before a quote.", href: "/custom/", image: "/images/range-covers/custom-tooling-cover.webp", alt: "Coated and uncoated custom carbide tools with varied cutting profiles" },
];
// Retained for historical product-data utilities, not the current primary navigation.
export const categoryCapabilities: Record<string, string> = {
  "turning-tools": "Turning inserts and holders, ISO and ANSI styles",
  "milling-tools": "Indexable cutters and milling bodies",
  "drilling-tools": "Indexable U drills, 2xD to 5xD",
  "tooling-systems": "BT / HSK / CAT holders, including damped bars",
  "cnc-inserts": "Carbide grades; confirm material and cutting conditions",
};
