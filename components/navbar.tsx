"use client";

import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
  NavigationMenuItem,
} from "@/components/ui/navigation-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function Navbar() {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();

  const navLinks = [
    { label: t("LibraryPageTitleDialog.title"), href: "/library" },
    { label: t("AboutPage.title"), href: "/about" },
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
      <NavigationMenu>
        <NavigationMenuList>
          {navLinks.map((link) => (
            <NavigationMenuItem key={link.href}>
              <NavigationMenuLink
                render={<Link href={link.href} />}
                className={cn(navigationMenuTriggerStyle(), "bg-transparent")}
              >
                {link.label}
              </NavigationMenuLink>
            </NavigationMenuItem>
          ))}

          <NavigationMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(navigationMenuTriggerStyle(), "bg-transparent")}
              >
                {t(`Navbar.language.${locale}`) ?? locale.toUpperCase()}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {routing.locales.map((availableLocale) => (
                  <DropdownMenuItem
                    key={availableLocale}
                    render={<Link href={pathname} locale={availableLocale} />}
                    className={cn(
                      availableLocale === locale ? "bg-muted/50" : undefined,
                    )}
                  >
                    {t(`Navbar.language.${availableLocale}`) ??
                      availableLocale.toUpperCase()}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </header>
  );
}
