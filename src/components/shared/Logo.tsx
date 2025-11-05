import Link from "next/link";
import { HardHat } from "lucide-react";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  isMobile?: boolean;
};

export function Logo({ className, isMobile = false }: LogoProps) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 text-lg font-bold", className)}>
      <div className="rounded-md bg-sidebar-primary p-2 text-sidebar-primary-foreground">
        <HardHat className={cn("h-5 w-5", isMobile && "h-6 w-6")} />
      </div>
      {!isMobile && <span className="font-headline text-sidebar-foreground">Gliding Hardware</span>}
    </Link>
  );
}
