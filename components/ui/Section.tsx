import { cn } from "@/lib/utils";
import React from "react";

interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  containerClassName?: string;
}

export function Section({
  className,
  containerClassName,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn("py-20 md:py-32 px-6", className)}
      {...props}
    >
      <div className={cn("max-w-5xl mx-auto w-full", containerClassName)}>
        {children}
      </div>
    </section>
  );
}
