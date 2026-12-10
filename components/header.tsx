"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { catalogueRanges, rangePath } from "@/lib/catalogue";
import { Icon, type IconName } from "./icon";
import { MaividaLogo } from "./maivida-logo";
import { ContactLinks } from "./contact-links";

export const mainLinks = [
  { href: "/", label: "Home" },
  ...catalogueRanges.map(range => ({ href: rangePath(range.id), label: range.title })),
  { href: "/custom/", label: "Custom / Non-standard" },
  { href: "/contact/", label: "Contact" },
];
const mobileQuickLinks: { href: string; label: string; icon: IconName }[] = [
  { href: "/products/", label: "Products", icon: "tooling" },
  { href: "/catalogue/", label: "Catalogs", icon: "catalog" },
  { href: "/contact/", label: "Contact", icon: "contact" },
];
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (event.key === "Escape") { setOpen(false); document.getElementById("menu-toggle")?.focus(); }
    }
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false);
    }
    if (open) { document.addEventListener("keydown", key); document.addEventListener("pointerdown", outside); }
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", outside); };
  }, [open]);
  return <header ref={header} className="site-header border-b border-line bg-white">
    <div className="shell flex min-h-21 flex-wrap items-center justify-between gap-x-4 gap-y-3 py-3">
      <Link href="/" aria-label="MAIVIDA home" onClick={() => setOpen(false)} className="brand max-w-[calc(100%-7rem)] lg:max-w-none">
        <span className="min-w-0 sm:hidden"><MaividaLogo compact /></span>
        <span className="hidden min-w-0 sm:block"><MaividaLogo /></span>
      </Link>
      <div className="hidden items-center gap-7 lg:flex"><Link href="/catalogue/" className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold"><Icon name="catalog" />Catalogues / PDF</Link><ContactLinks inline /></div>
      <button id="menu-toggle" type="button" className="flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap border border-silver px-3 text-xs font-semibold text-steel hover:bg-paper lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}><Icon name={open ? "close" : "menu"} className="size-5" /><span>{open ? "Close" : "Menu"}</span></button>
    </div>
    <div className={`${open ? "block" : "hidden"} border-t border-line lg:block`}><nav id="main-navigation" aria-label="Main navigation" className="shell flex flex-col gap-1 py-3 lg:flex-row lg:items-center lg:justify-between lg:gap-3 lg:py-0">
      <div className="mb-2 grid grid-cols-3 gap-2 border-b border-line pb-4 lg:hidden">
        {mobileQuickLinks.map(link => <Link key={link.href} href={link.href} onClick={() => setOpen(false)} aria-current={pathname.replace(/\/$/, "") === link.href.replace(/\/$/, "") ? "page" : undefined} className="flex min-h-16 flex-col items-center justify-center gap-2 border border-line bg-paper px-2 py-3 text-xs font-semibold text-steel hover:border-silver"><Icon name={link.icon} /><span>{link.label}</span></Link>)}
      </div>
      {mainLinks.map(link => <Link key={link.href} href={link.href} onClick={() => setOpen(false)} aria-current={(link.href === "/" ? pathname === "/" : pathname.startsWith(link.href.replace(/\/$/, ""))) ? "page" : undefined} className={`nav-link ${link.href === "/contact/" ? "hidden lg:flex" : "flex"} min-h-12 items-center py-3 text-xs`}>{link.label}</Link>)}
      <div className="mt-2 border-t border-line pt-4 lg:hidden"><ContactLinks /></div>
    </nav></div>
  </header>;
}
