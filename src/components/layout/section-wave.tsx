import { cn } from "@/lib/utils";

export function SectionWave({
  className,
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 42"
      preserveAspectRatio="none"
      className={cn(
        "block w-full h-6 sm:h-9 fill-current pointer-events-none",
        flip && "rotate-180",
        className
      )}
    >
      <path d="M0,32 C320,2 1120,2 1440,32 L1440,42 L0,42 Z" />
    </svg>
  );
}
