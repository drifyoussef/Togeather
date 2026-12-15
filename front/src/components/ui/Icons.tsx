import React from "react";

type IconProps = { size?: number; className?: string; strokeWidth?: number };

const Stroke: React.FC<IconProps & { children: React.ReactNode }> = ({
  size = 20,
  className,
  strokeWidth = 2,
  children,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    {children}
  </svg>
);

/* ---------- Marque ---------- */

/** Logo Togeather (assiette-bulle, cuillère et fourchette), reprend public/brand/togeather-logo.svg */
export const LogoMark: React.FC<IconProps> = ({ size = 32, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 2 122 122"
    aria-hidden="true"
    className={className}
  >
    <g fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M75 18.6A44 44 0 0 0 21.9 82" />
      <path d="M98.1 38A44 44 0 0 1 96 85.2L106 106L80 99.2A44 44 0 0 1 46.4 101.8" />
      <path d="M86 19L55 44" />
    </g>
    <ellipse cx="45.5" cy="52" rx="13" ry="8.5" transform="rotate(-39 45.5 52)" fill="currentColor" />
    <g
      transform="translate(32 110) rotate(-51)"
      fill="none"
      stroke="currentColor"
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M0 0H66" />
      <path d="M66 -9H54Q48 -9 48 -3V3Q48 9 54 9H66" />
    </g>
  </svg>
);

/* ---------- Cuisines ---------- */

export const CATEGORIES = [
  "Asiatique",
  "Pizza",
  "Poulet",
  "Sandwich",
  "Mexicain",
  "Burger",
  "Glaces",
  "Boissons",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CategoryIcon: React.FC<IconProps & { category: string }> = ({
  category,
  ...p
}) => {
  switch (category) {
    case "Asiatique":
      return (
        <Stroke {...p}>
          <path d="M3 11h18a9 9 0 0 1-18 0Z" />
          <path d="M14 3l-5 7M19 4l-7 6" />
        </Stroke>
      );
    case "Pizza":
      return (
        <Stroke {...p}>
          <path d="M12 21 3 6a15 15 0 0 1 18 0Z" />
          <circle cx="10" cy="10" r="1" />
          <circle cx="14" cy="13" r="1" />
        </Stroke>
      );
    case "Poulet":
      return (
        <Stroke {...p}>
          <ellipse cx="15" cy="9" rx="6" ry="4.5" transform="rotate(-45 15 9)" />
          <path d="M11 13l-6 6M4 17l3 3" />
        </Stroke>
      );
    case "Sandwich":
      return (
        <Stroke {...p}>
          <path d="M3 10l9-6 9 6Z" />
          <path d="M3 14h18M4 18h16" />
        </Stroke>
      );
    case "Mexicain":
      return (
        <Stroke {...p}>
          <path d="M3 18a9 9 0 0 1 18 0Z" />
          <path d="M8 13l1 1M12 11v1.5M16 13l-1 1" />
        </Stroke>
      );
    case "Burger":
      return (
        <Stroke {...p}>
          <path d="M4 11a8 6 0 0 1 16 0Z" />
          <path d="M3 15h18M5 19h14" />
        </Stroke>
      );
    case "Glaces":
      return (
        <Stroke {...p}>
          <circle cx="12" cy="8" r="4.5" />
          <path d="M8 11l4 10 4-10" />
        </Stroke>
      );
    case "Boissons":
      return (
        <Stroke {...p}>
          <path d="M6 8h12l-1.5 13h-9Z" />
          <path d="M12 8l2-5h3" />
        </Stroke>
      );
    default:
      return (
        <Stroke {...p}>
          <circle cx="12" cy="12" r="8" />
        </Stroke>
      );
  }
};

/* « Envie d'asiatique », « Envie de pizza »… */
export const cravingLabel = (category: string) => {
  const c = (category || "").toLowerCase();
  if (!c) return "";
  return /^[aeiouyéèêh]/.test(c) ? `Envie d’${c}` : `Envie de ${c}`;
};

/* ---------- Actions ---------- */

export const ArrowRight: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Stroke>
);

export const ArrowLeft: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Stroke>
);

export const Close: React.FC<IconProps> = (p) => (
  <Stroke strokeWidth={2.2} {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Stroke>
);

export const HeartFill: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
  </svg>
);

export const Heart: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
  </Stroke>
);

export const Search: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Stroke>
);

export const Send: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M4 12 20 4l-6 16-3-7Z" />
    <path d="m11 13 9-9" />
  </Stroke>
);

export const Chat: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
  </Stroke>
);

export const Trash: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </Stroke>
);

export const Flag: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
  </Stroke>
);

export const Eye: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </Stroke>
);

export const EyeOff: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M3 3l18 18" />
    <path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7c1.9 0 3.5-.6 4.9-1.4" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </Stroke>
);

export const Camera: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M4 8h3l2-3h6l2 3h3v11H4Z" />
    <circle cx="12" cy="13" r="3.5" />
  </Stroke>
);

export const UserIcon: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </Stroke>
);

export const Users: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
    <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6" />
  </Stroke>
);

export const Mail: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="m4 7 8 6 8-6" />
  </Stroke>
);

export const Check: React.FC<IconProps> = (p) => (
  <Stroke strokeWidth={2.4} {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Stroke>
);

export const CreditCard: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <rect x="2.5" y="5" width="19" height="14" rx="3" />
    <path d="M2.5 10h19M7 15h3" />
  </Stroke>
);

export const Lock: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <rect x="4" y="10" width="16" height="11" rx="3" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </Stroke>
);

export const Sparkle: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" />
    <path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7Z" />
  </Stroke>
);

export const Star: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />
  </svg>
);

export const MapPin: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </Stroke>
);

export const Phone: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </Stroke>
);

export const Clock: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Stroke>
);

export const Globe: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
  </Stroke>
);

export const Logout: React.FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11" />
  </Stroke>
);
