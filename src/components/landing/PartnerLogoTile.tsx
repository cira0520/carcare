import type { PartnerItem } from "@/features/landing/partners";

type Size = "strip" | "footer" | "vin";

const SIZE: Record<
  Size,
  { shell: string; img: string }
> = {
  strip: {
    shell:
      "inline-flex h-[4.5rem] w-[10.5rem] items-center justify-center rounded-xl bg-white px-4 py-3 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.55)] ring-1 ring-white/20 md:h-[5.25rem] md:w-[12.5rem] md:px-5",
    img: "max-h-12 w-auto max-w-[9.5rem] object-contain md:max-h-14 md:max-w-[11rem]",
  },
  footer: {
    shell:
      "inline-flex h-14 w-40 items-center justify-center rounded-lg bg-white px-3 py-2 shadow-[0_6px_18px_-10px_rgba(0,0,0,0.5)] ring-1 ring-white/15 md:h-16 md:w-44",
    img: "max-h-10 w-auto max-w-[9.5rem] object-contain md:max-h-11",
  },
  vin: {
    shell:
      "inline-flex h-20 w-52 items-center justify-center rounded-xl bg-white px-5 py-4 shadow-[0_10px_28px_-12px_rgba(0,0,0,0.55)] ring-1 ring-white/20",
    img: "max-h-14 w-auto max-w-[11rem] object-contain",
  },
};

/**
 * Partner logo on a light plate so dark/opaque PNG backgrounds stay readable
 * on the dark landing theme. Prefer true transparent PNGs when uploading.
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

  const shellClass = `partner-logo-tile ${s.shell} transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-12px_rgba(0,0,0,0.65)]`;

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
