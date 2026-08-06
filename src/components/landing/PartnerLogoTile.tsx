import type { PartnerItem } from "@/features/landing/partners";

type Size = "strip" | "footer" | "vin";

const SIZE: Record<
  Size,
  { shell: string; img: string }
> = {
  strip: {
    shell:
      "inline-flex h-[4.5rem] w-[10.5rem] items-center justify-center bg-transparent px-4 py-3 md:h-[5.25rem] md:w-[12.5rem] md:px-5",
    img: "max-h-12 w-auto max-w-[9.5rem] object-contain md:max-h-14 md:max-w-[11rem]",
  },
  footer: {
    shell:
      "inline-flex h-14 w-40 items-center justify-center bg-transparent px-3 py-2 md:h-16 md:w-44",
    img: "max-h-10 w-auto max-w-[9.5rem] object-contain md:max-h-11",
  },
  vin: {
    shell:
      "inline-flex h-20 w-52 items-center justify-center bg-transparent px-5 py-4",
    img: "max-h-14 w-auto max-w-[11rem] object-contain",
  },
};

/**
 * Full-color partner logo at a fixed slot size, no plate — transparent over the page.
 * Best with PNG/WebP that already have a transparent background.
 */
export function PartnerLogoTile({
  partner,
  size = "strip",
}: {
  partner: PartnerItem;
  size?: Size;
}) {
  const s = SIZE[size];
  const image = (
    // eslint-disable-next-line @next/next/no-img-element -- dynamic admin uploads
    <img
      src={partner.logoUrl}
      alt={partner.name}
      className={`partner-logo-img ${s.img}`}
      loading="lazy"
      decoding="async"
    />
  );

  const shellClass = `partner-logo-tile ${s.shell} transition-opacity duration-200 hover:opacity-90`;

  if (partner.href) {
    return (
      <a
        href={partner.href}
        target="_blank"
        rel="noopener noreferrer"
        className={shellClass}
        title={partner.name}
        aria-label={partner.name}
      >
        {image}
      </a>
    );
  }

  return (
    <span className={shellClass} title={partner.name} role="img" aria-label={partner.name}>
      {image}
    </span>
  );
}
