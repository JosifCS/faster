"use client";

import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
  NavigationMenuItem,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";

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
      <NavigationMenu className="flex">
        <NavigationMenuList>
          {navLinks.map((link) => (
            <NavigationMenuItem key={link.href}>
              <NavigationMenuLink
                asChild
                className={cn(navigationMenuTriggerStyle(), "bg-transparent")}
              >
                <Link href={link.href}>{link.label}</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
          ))}
        </NavigationMenuList>
      </NavigationMenu>
    </header>
  );
}
