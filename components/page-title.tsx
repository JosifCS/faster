import { cn } from "@/lib/utils";
import { ReactNode } from "react";

type PageTitleProps = {
  title: string;
  children?: ReactNode;
  className?: string;
};

export function PageTitle({ title, children, className }: PageTitleProps) {
  return (
    <div className={cn("flex items-center justify-between gap-4", className)}>
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
        {title}
      </h1>
      {children ? <div className="shrink-0">{children}</div> : null}
    </div>
  );
}
