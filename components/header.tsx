"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { productLines } from "@/lib/positioning";
import { Arrow } from "./ui";
import { Icon, type IconName } from "./icon";
import { MaividaLogo } from "./maivida-logo";
import { ContactLinks } from "./contact-links";

const links: { href: string; label: string; icon: IconName }[] = [
  { href: "/products", label: "Products", icon: "catalog" },
  { href: "/catalogs", label: "Catalogs", icon: "catalog" },
  { href: "/about", label: "About", icon: "about" },
  { href: "/contact", label: "Contact", icon: "contact" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const productMenu = useRef<HTMLDivElement>(null);
  function closeMenus() { setOpen(false); setProductsOpen(false); }
  useEffect(() => {
    function close(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (productsOpen) { setProductsOpen(false); document.getElementById("products-toggle")?.focus(); }
        else { setOpen(false); document.getElementById("menu-toggle")?.focus(); }
      }
    }
    if (open || productsOpen) document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open, productsOpen]);
  useEffect(() => {
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !productMenu.current?.contains(event.target)) setProductsOpen(false);
    }
    if (productsOpen) document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [productsOpen]);
  return <header className="site-header border-b border-line bg-white">
    <div className="border-b border-line bg-paper">
      <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2">
        <p className="hidden text-[10px] font-medium uppercase tracking-[.12em] text-muted md:block">Tooling enquiries / Direct contact</p>
        <ContactLinks inline />
      </div>
    </div>
    <div className="shell flex min-h-21 flex-wrap items-center justify-between gap-x-3 md:gap-x-6 xl:flex-nowrap">
      <Link href="/" aria-label="MAIVIDA home" onClick={closeMenus} className="brand max-w-[calc(100%-3.5rem)] xl:max-w-none"><MaividaLogo /></Link>
      <button id="menu-toggle" className="icon-label flex size-11 shrink-0 items-center justify-center border border-line xl:hidden" aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>
        <Icon name={open ? "close" : "menu"} className="size-5" /><span className="sr-only">{open ? "Close menu" : "Menu"}</span>
      </button>
      <nav id="main-navigation" aria-label="Main navigation" className={`${open ? "flex" : "hidden"} w-full flex-col gap-1 border-t border-line py-4 xl:flex xl:w-auto xl:flex-row xl:items-center xl:gap-4 xl:border-0 xl:py-0`}>
        {links.map(link => link.href === "/products" ? <div key={link.href} ref={productMenu} className="relative" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setProductsOpen(false); }}>
          <div className="flex items-center justify-between">
            <Link href={link.href} onClick={closeMenus} aria-current={pathname.startsWith(link.href) || pathname.startsWith("/solid-carbide-end-mills/") ? "page" : undefined} className="nav-link icon-label flex min-h-11 items-center gap-2 py-3 text-xs"><Icon name={link.icon} /><span>{link.label}</span></Link>
            <button id="products-toggle" type="button" className="ml-1 flex size-11 items-center justify-center" aria-label="Show product categories" aria-controls="product-navigation" aria-expanded={productsOpen} onClick={() => setProductsOpen(!productsOpen)}><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" aria-hidden="true"><path d={productsOpen ? "m5 12 5-5 5 5" : "m5 8 5 5 5-5"} /></svg></button>
          </div>
          <div id="product-navigation" hidden={!productsOpen} className="product-navigation border border-line bg-white p-5">
            <p className="eyebrow text-muted">Our three lines</p>
            <ul className="mt-2 grid gap-1">{productLines.map(line => <li key={line.id}><Link href={line.href} onClick={closeMenus} className="flex min-h-11 items-center text-sm text-muted hover:text-steel hover:underline">{line.title}{line.id === "toolholders" ? " / Damped boring bars" : ""}</Link></li>)}</ul>
            <Link href="/products/" onClick={closeMenus} className="mt-4 flex min-h-11 items-center justify-between gap-4 border-t border-line pt-3 text-xs font-semibold">Browse the product catalog <Arrow /></Link>
          </div>
        </div> : <Link key={link.href} href={link.href} onClick={closeMenus} aria-current={pathname.startsWith(link.href) ? "page" : undefined} className="nav-link icon-label flex min-h-11 items-center gap-2 py-3 text-xs"><Icon name={link.icon} /><span>{link.label}</span></Link>)}
        <Link href="/contact" onClick={closeMenus} className="button button-dark my-2 xl:my-0"><span className="inline-flex items-center gap-2"><Icon name="quote" />Request a Quote</span><Arrow /></Link>
      </nav>
    </div>
  </header>;
}
