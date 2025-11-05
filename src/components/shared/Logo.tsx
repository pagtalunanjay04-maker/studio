import Link from "next/link";
import { HardHat } from "lucide-react";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  isMobile?: boolean;
  variant?: 'sidebar' | 'header';
};

export function Logo({ className, isMobile = false, variant = 'sidebar' }: LogoProps) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 text-lg font-bold", className)}>
      <div className={cn(
          "rounded-md p-2",
          variant === 'sidebar' && "bg-sidebar-primary text-sidebar-primary-foreground",
          variant === 'header' && "bg-primary text-primary-foreground"
      )}>
        <HardHat className={cn("h-5 w-5", isMobile && "h-6 w-6")} />
      </div>
      {!isMobile && (
        <span className={cn(
            "font-headline",
            variant === 'sidebar' && "text-sidebar-foreground",
            variant === 'header' && "text-primary dark:text-primary-foreground"
        )}>
            Gliding Hardware
        </span>
      )}
    </Link>
  );
}
