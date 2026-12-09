export const aboutParagraphs = [
  "Maivida Tech is a cutting tool supplier based in Zhuzhou, China - the city where China's tungsten carbide industry started and still runs.",
  "We do not run our own plant. We organise production across a small circle of workshops in Zhuzhou that grind, coat and inspect to drawing. That is why we can take a special order without asking you to fund a new production line. That is why there is no plant overhead in your price, and why a new special does not start with a minimum order big enough to justify a production line.",
  "Three lines, nothing else: indexable U drills, CNC toolholders including damped boring bars, and specials made to drawing.",
  "If the job does not fit the catalogue, send the drawing and the machine interface. We will tell you whether it is a fit before talking about price.",
];

export const drawingEmailHref = "mailto:sales@maivida.com?subject=Tooling%20drawing%20enquiry&body=Please%20find%20my%20drawing%20attached.%0A%0AMachine%20interface%3A%0AWorkpiece%20material%3A%0AQuantity%3A%0ARequired%20delivery%20date%3A";

export const productLines = [
  { id: "u-drills", title: "Indexable U drills", description: "Indexable U drills, 2xD to 5xD", href: "/products/?category=Drilling%20Tools#results", image: "/media/图_01_钻体微距_1200.jpg", alt: "Solid carbide drill body, flute and cutting edge" },
  { id: "toolholders", title: "CNC toolholders", description: "BT / HSK / CAT holders, including damped bars", href: "/products/?category=Tooling%20Systems#results", image: "/media/图_02_刀具群组_1200.jpg", alt: "Indexable tooling range for turning and milling" },
  { id: "specials", title: "Specials made to drawing", description: "Tooling organised to your drawing and machine interface", href: "/contact/", image: "/media/图_03_磨削冷却_1200.jpg", alt: "Five-axis grinding of a carbide tool with coolant" },
];

export const categoryCapabilities: Record<string, string> = {
  "turning-tools": "Turning inserts and holders, ISO and ANSI styles",
  "milling-tools": "Indexable cutters and milling bodies",
  "drilling-tools": "Indexable U drills, 2xD to 5xD",
  "tooling-systems": "BT / HSK / CAT holders, including damped bars",
  "cnc-inserts": "Coated carbide grades for steel, stainless and cast iron",
};
