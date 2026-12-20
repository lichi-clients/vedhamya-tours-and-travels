import Link from "next/link";
import { cn } from "@/lib/utils";

export function Wordmark({
  className,
  inverted = false,
  href = "/",
}: {
  className?: string;
  inverted?: boolean;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex flex-col leading-none group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md",
        className
      )}
    >
      <span className="flex items-center gap-2">
        <span
          className={cn(
            "font-display text-xl sm:text-2xl font-extrabold tracking-tight",
            inverted ? "text-white" : "text-primary"
          )}
        >
          Vedhamya
        </span>
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-full bg-accent transition-transform duration-200 group-hover:scale-125"
        />
      </span>
      <span
        className={cn(
          "text-[10px] sm:text-[11px] font-bold tracking-[0.22em] uppercase mt-0.5",
          inverted ? "text-amber-200/90" : "text-muted-foreground"
        )}
      >
        Tours N Travels
      </span>
    </Link>
  );
}
