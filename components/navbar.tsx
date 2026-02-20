"use client";

import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";

const navLinks = [
  { label: "Domov", href: "/" },
  { label: "Funkce", href: "#funkce" },
  { label: "O projektu", href: "#o-projektu" },
  { label: "Kontakt", href: "#kontakt" },
];

export function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 lg:px-10">
      {/* Brand */}
      <Link
        href="/"
        className="flex items-baseline text-xl font-bold tracking-tight"
      >
        <span className="text-foreground">fast</span>
        <span className="text-primary">e</span>
        <span className="text-foreground">r</span>
      </Link>

      {/* Navigation */}
      <NavigationMenu className="hidden md:flex">
        <NavigationMenuList>
          {navLinks.map((link) => (
            <NavigationMenuItem key={link.href}>
              <NavigationMenuLink
                asChild
                className={navigationMenuTriggerStyle()}
              >
                <Link
                  href={link.href}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
          ))}
        </NavigationMenuList>
      </NavigationMenu>

      {/* Mobile menu button */}
      <MobileMenu />
    </header>
  );
}

function MobileMenu() {
  return (
    <div className="md:hidden">
      <input type="checkbox" id="mobile-menu-toggle" className="peer sr-only" />
      <label
        htmlFor="mobile-menu-toggle"
        className="flex cursor-pointer flex-col gap-1.5 peer-checked:[&>span:nth-child(1)]:translate-y-2 peer-checked:[&>span:nth-child(1)]:rotate-45 peer-checked:[&>span:nth-child(2)]:opacity-0 peer-checked:[&>span:nth-child(3)]:-translate-y-2 peer-checked:[&>span:nth-child(3)]:-rotate-45"
        aria-label="Otevrit menu"
      >
        <span className="h-0.5 w-6 bg-foreground transition-all duration-300" />
        <span className="h-0.5 w-6 bg-foreground transition-all duration-300" />
        <span className="h-0.5 w-6 bg-foreground transition-all duration-300" />
      </label>

      {/* Mobile dropdown */}
      <nav className="pointer-events-none absolute top-full right-0 left-0 max-h-0 overflow-hidden px-6 opacity-0 transition-all duration-300 peer-checked:pointer-events-auto peer-checked:max-h-64 peer-checked:opacity-100">
        <ul className="flex flex-col gap-2 rounded-md border border-border/20 bg-popover/80 p-4 backdrop-blur-xl">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="block rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
