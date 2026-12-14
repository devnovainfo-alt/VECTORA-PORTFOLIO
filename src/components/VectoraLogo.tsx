import Image from "next/image";

interface VectoraLogoProps {
  className?: string;
  showSubtext?: boolean;
}

export function VectoraLogo({
  className = "",
  showSubtext = false,
}: VectoraLogoProps) {
  return (
    <span className={`inline-flex flex-col items-start ${className}`}>
      <Image
        src="/brand/vectora-logo.png"
        alt="Vectora Digital"
        width={185}
        height={46}
        priority
        unoptimized
        className="h-9 w-auto sm:h-11 object-contain"
      />
      {showSubtext && (
        <span className="mt-1.5 text-[11px] font-semibold tracking-widest uppercase text-[var(--text-secondary)]">
          Alger • Studio &amp; Performance
        </span>
      )}
    </span>
  );
}
