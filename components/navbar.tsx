"use client";

import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
  NavigationMenuItem,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";

export function Navbar() {
  const t = useTranslations("Navbar");
  const locale = useLocale();
  const pathname = usePathname();

  const navLinks = [
    { label: t("home"), href: "/" },
    { label: t("features"), href: "#funkce" },
    { label: t("about"), href: "#o-projektu" },
    { label: t("contact"), href: "#kontakt" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 lg:px-10">
      <Link
        href="/"
        className="flex items-baseline text-xl font-bold tracking-tight"
      >
        <span className="text-foreground">fa</span>
        <span className="text-primary">s</span>
        <span className="text-foreground">ter</span>
      </Link>

      {/* Navigation */}
      <NavigationMenu viewport={false}>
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

          <NavigationMenuItem>
            <NavigationMenuTrigger className="bg-transparent">
              {t(`language.${locale}`) ?? locale.toUpperCase()}
            </NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul>
                {routing.locales.map((availableLocale) => (
                  <li key={availableLocale}>
                    <NavigationMenuLink
                      asChild
                      active={availableLocale === locale}
                    >
                      <Link href={pathname} locale={availableLocale}>
                        {t(`language.${availableLocale}`) ??
                          availableLocale.toUpperCase()}
                      </Link>
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </header>
  );
}
