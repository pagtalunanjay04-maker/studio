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
    <Link href="/" className={cn("flex items-center gap-3 font-bold transition-transform active:scale-95", className)}>
      {variant === 'sidebar' ? (
        <span className={cn(
          "font-headline text-2xl tracking-wide",
          variant === 'sidebar' && "text-sidebar-foreground",
          variant === 'header' && "text-foreground"
        )}>
          eProduct
        </span>
      ) : (
        <>
          <div className={cn(
              "rounded-lg p-2 transition-all",
              variant === 'header' && "bg-primary text-primary-foreground"
          )}>
            <HardHat className={cn("h-5 w-5", isMobile && "h-6 w-6")} />
          </div>
          {!isMobile && (
            <span className={cn(
                "font-headline text-xl",
                variant === 'header' && "text-foreground"
            )}>
                Gliding Hardware
            </span>
          )}
        </>
      )}
    </Link>
  );
}
