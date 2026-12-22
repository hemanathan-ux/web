import Image from "next/image";

// Single place to update the hospital logo used in the public header, footer and admin portal.
// Source: web/public/images/Biyyam Ayurveda Care Logo.png (2172 x 724, transparent, dark ink).
const LOGO_SRC = "/images/Biyyam%20Ayurveda%20Care%20Logo.png";

const SIZES = {
  sm: { height: 28, width: 84, className: "h-7 w-[84px]" },
  md: { height: 36, width: 108, className: "h-7 w-[84px] sm:h-9 sm:w-[108px]" },
  lg: { height: 44, width: 132, className: "h-9 w-[108px] sm:h-11 sm:w-[132px]" },
} as const;

export function BrandLogo({
  size = "md",
  onDark = false,
  priority = false,
  className = "",
}: {
  size?: keyof typeof SIZES;
  onDark?: boolean;
  priority?: boolean;
  className?: string;
}) {
  const s = SIZES[size];
  const image = (
    <Image
      src={LOGO_SRC}
      alt="Biyyam Ayurveda Care"
      width={s.width}
      height={s.height}
      priority={priority}
      className={`${s.className} object-contain shrink-0`}
    />
  );

  if (onDark) {
    return <span className={`inline-flex items-center rounded-[8px] bg-white px-2 py-1 ${className}`}>{image}</span>;
  }
  return <span className={`inline-flex items-center ${className}`}>{image}</span>;
}
