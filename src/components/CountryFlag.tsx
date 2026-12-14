"use client";

import React from "react";

interface CountryFlagProps {
  code?: string | null;
  title?: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CountryFlagProps["size"]>, string> = {
  xs: "h-3 w-[18px]",
  sm: "h-3.5 w-[21px]",
  md: "h-4 w-6",
  lg: "h-5 w-[30px]",
};

function renderFlagSvg(code: string): React.ReactNode {
  switch (code) {
    // England – St George's Cross
    case "ENG":
      return (
        <>
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect x="10.2" width="3.6" height="16" fill="#CE1124" />
          <rect y="6.2" width="24" height="3.6" fill="#CE1124" />
        </>
      );

    // Scotland – Saltire
    case "SCO":
      return (
        <>
          <rect width="24" height="16" fill="#005EB8" />
          <path d="M0,0 L24,16 M24,0 L0,16" stroke="#FFFFFF" strokeWidth="3.2" />
        </>
      );

    // Wales – White/Green with stylized Red Dragon silhouette
    case "WAL":
      return (
        <>
          <rect width="24" height="8" fill="#FFFFFF" />
          <rect y="8" width="24" height="8" fill="#00AB39" />
          <path
            d="M6.5 11.2 C7.8 9.2 10 8.5 12.2 8.7 C13.5 7.4 15.2 6.8 16.8 7.5 C16 8.3 15.6 9.1 16.5 9.8 C15 10.2 14.3 11 15 12.2 L13.4 12.2 C12.8 11.2 11.4 11 10.2 11.5 L9.3 12.6 L7.8 12.4 L8.4 11.2 Z"
            fill="#D30731"
          />
          <circle cx="9.2" cy="7.7" r="1.2" fill="#D30731" />
        </>
      );

    // Northern Ireland – Ulster Banner (St George's Cross + Red Hand star)
    case "NIR":
      return (
        <>
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect x="10.2" width="3.6" height="16" fill="#CE1124" />
          <rect y="6.2" width="24" height="3.6" fill="#CE1124" />
          <polygon
            points="12,5 12.8,6.7 14.6,6.7 13.3,8 14.6,9.3 12.8,9.3 12,11 11.2,9.3 9.4,9.3 10.7,8 9.4,6.7 11.2,6.7"
            fill="#FFFFFF"
          />
          <circle cx="12" cy="8" r="1.1" fill="#CE1124" />
        </>
      );

    // Germany
    case "GER":
      return (
        <>
          <rect width="24" height="5.34" fill="#111111" />
          <rect y="5.33" width="24" height="5.34" fill="#DD0000" />
          <rect y="10.66" width="24" height="5.34" fill="#FFCE00" />
        </>
      );

    // Netherlands
    case "NED":
      return (
        <>
          <rect width="24" height="5.34" fill="#AE1C28" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.66" width="24" height="5.34" fill="#21468B" />
        </>
      );

    // Belgium
    case "BEL":
      return (
        <>
          <rect width="8" height="16" fill="#111111" />
          <rect x="8" width="8" height="16" fill="#FDDA24" />
          <rect x="16" width="8" height="16" fill="#EF3340" />
        </>
      );

    // Austria
    case "AUT":
      return (
        <>
          <rect width="24" height="5.34" fill="#ED2939" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.66" width="24" height="5.34" fill="#ED2939" />
        </>
      );

    // Ireland
    case "IRL":
      return (
        <>
          <rect width="8" height="16" fill="#169B62" />
          <rect x="8" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" width="8" height="16" fill="#FF883E" />
        </>
      );

    // Poland
    case "POL":
      return (
        <>
          <rect width="24" height="8" fill="#FFFFFF" />
          <rect y="8" width="24" height="8" fill="#DC143C" />
        </>
      );

    // Australia
    case "AUS":
      return (
        <>
          <rect width="24" height="16" fill="#012169" />
          {/* Canton Union Jack simplified */}
          <rect width="11" height="8" fill="#012169" />
          <path d="M0,0 L11,8 M11,0 L0,8" stroke="#FFFFFF" strokeWidth="1.6" />
          <path d="M0,0 L11,8 M11,0 L0,8" stroke="#C8102E" strokeWidth="0.7" />
          <rect x="4.5" width="2" height="8" fill="#FFFFFF" />
          <rect y="3" width="11" height="2" fill="#FFFFFF" />
          <rect x="5" width="1" height="8" fill="#C8102E" />
          <rect y="3.5" width="11" height="1" fill="#C8102E" />
          {/* Commonwealth & Southern Cross stars */}
          <circle cx="5.5" cy="12" r="1.4" fill="#FFFFFF" />
          <circle cx="17.5" cy="4" r="0.9" fill="#FFFFFF" />
          <circle cx="20.5" cy="7" r="0.9" fill="#FFFFFF" />
          <circle cx="15.5" cy="8.2" r="0.9" fill="#FFFFFF" />
          <circle cx="18" cy="12.5" r="0.9" fill="#FFFFFF" />
          <circle cx="19.5" cy="9.6" r="0.6" fill="#FFFFFF" />
        </>
      );

    // New Zealand
    case "NZL":
      return (
        <>
          <rect width="24" height="16" fill="#012169" />
          <path d="M0,0 L11,8 M11,0 L0,8" stroke="#FFFFFF" strokeWidth="1.6" />
          <path d="M0,0 L11,8 M11,0 L0,8" stroke="#C8102E" strokeWidth="0.7" />
          <rect x="4.5" width="2" height="8" fill="#FFFFFF" />
          <rect y="3" width="11" height="2" fill="#FFFFFF" />
          <rect x="5" width="1" height="8" fill="#C8102E" />
          <rect y="3.5" width="11" height="1" fill="#C8102E" />
          <circle cx="18" cy="3.8" r="1.1" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.4" />
          <circle cx="20.8" cy="7.2" r="1.1" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.4" />
          <circle cx="15.5" cy="7.6" r="1.1" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.4" />
          <circle cx="18" cy="12.2" r="1.1" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.4" />
        </>
      );

    // USA
    case "USA":
      return (
        <>
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect y="0" width="24" height="1.3" fill="#B22234" />
          <rect y="2.5" width="24" height="1.3" fill="#B22234" />
          <rect y="5" width="24" height="1.3" fill="#B22234" />
          <rect y="7.5" width="24" height="1.3" fill="#B22234" />
          <rect y="10" width="24" height="1.3" fill="#B22234" />
          <rect y="12.5" width="24" height="1.3" fill="#B22234" />
          <rect y="14.7" width="24" height="1.3" fill="#B22234" />
          <rect width="10.5" height="8.8" fill="#3C3B6E" />
          <circle cx="2.5" cy="2.2" r="0.6" fill="#FFFFFF" />
          <circle cx="5.2" cy="2.2" r="0.6" fill="#FFFFFF" />
          <circle cx="8" cy="2.2" r="0.6" fill="#FFFFFF" />
          <circle cx="3.8" cy="4.4" r="0.6" fill="#FFFFFF" />
          <circle cx="6.6" cy="4.4" r="0.6" fill="#FFFFFF" />
          <circle cx="2.5" cy="6.6" r="0.6" fill="#FFFFFF" />
          <circle cx="5.2" cy="6.6" r="0.6" fill="#FFFFFF" />
          <circle cx="8" cy="6.6" r="0.6" fill="#FFFFFF" />
        </>
      );

    // Canada
    case "CAN":
      return (
        <>
          <rect width="6" height="16" fill="#D80621" />
          <rect x="6" width="12" height="16" fill="#FFFFFF" />
          <rect x="18" width="6" height="16" fill="#D80621" />
          <polygon
            points="12,3.5 13,6.2 15.2,5.6 14,7.8 15.8,8.8 13.5,9.8 13.8,11.2 12.4,10.6 12.4,12.8 11.6,12.8 11.6,10.6 10.2,11.2 10.5,9.8 8.2,8.8 10,7.8 8.8,5.6 11,6.2"
            fill="#D80621"
          />
        </>
      );

    // Japan
    case "JPN":
      return (
        <>
          <rect width="24" height="16" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="4.5" fill="#BC002D" />
        </>
      );

    // Sweden
    case "SWE":
      return (
        <>
          <rect width="24" height="16" fill="#006AA7" />
          <rect x="7" width="3.2" height="16" fill="#FECC02" />
          <rect y="6.4" width="24" height="3.2" fill="#FECC02" />
        </>
      );

    // Norway
    case "NOR":
      return (
        <>
          <rect width="24" height="16" fill="#BA0C2F" />
          <rect x="6.5" width="4.4" height="16" fill="#FFFFFF" />
          <rect y="5.8" width="24" height="4.4" fill="#FFFFFF" />
          <rect x="7.6" width="2.2" height="16" fill="#00205B" />
          <rect y="6.9" width="24" height="2.2" fill="#00205B" />
        </>
      );

    // Czech Republic
    case "CZE":
      return (
        <>
          <rect width="24" height="8" fill="#FFFFFF" />
          <rect y="8" width="24" height="8" fill="#D7141A" />
          <polygon points="0,0 11.5,8 0,16" fill="#11457E" />
        </>
      );

    // Philippines
    case "PHL":
    case "PHI":
      return (
        <>
          <rect width="24" height="8" fill="#0038A8" />
          <rect y="8" width="24" height="8" fill="#CE1126" />
          <polygon points="0,0 10.5,8 0,16" fill="#FFFFFF" />
          <circle cx="3.8" cy="8" r="1.8" fill="#FCD116" />
        </>
      );

    // Hong Kong
    case "HKG":
      return (
        <>
          <rect width="24" height="16" fill="#DE2910" />
          <circle cx="12" cy="5.2" r="1.8" fill="#FFFFFF" />
          <circle cx="14.7" cy="7.2" r="1.8" fill="#FFFFFF" />
          <circle cx="13.7" cy="10.4" r="1.8" fill="#FFFFFF" />
          <circle cx="10.3" cy="10.4" r="1.8" fill="#FFFFFF" />
          <circle cx="9.3" cy="7.2" r="1.8" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="1.2" fill="#DE2910" />
        </>
      );

    // Macau
    case "MAC":
      return (
        <>
          <rect width="24" height="16" fill="#00785E" />
          <circle cx="12" cy="3.6" r="0.9" fill="#FFDE00" />
          <circle cx="9.4" cy="4.4" r="0.55" fill="#FFDE00" />
          <circle cx="14.6" cy="4.4" r="0.55" fill="#FFDE00" />
          <ellipse cx="12" cy="8.5" rx="3.2" ry="2.2" fill="#FFFFFF" />
          <rect x="6" y="11.4" width="12" height="1.2" rx="0.6" fill="#FFFFFF" />
          <rect x="8" y="13.2" width="8" height="1" rx="0.5" fill="#FFFFFF" />
        </>
      );

    // Turkey
    case "TUR":
      return (
        <>
          <rect width="24" height="16" fill="#E30A17" />
          <circle cx="9.5" cy="8" r="4" fill="#FFFFFF" />
          <circle cx="10.7" cy="8" r="3.2" fill="#E30A17" />
          <polygon
            points="15.2,6.2 15.8,7.6 17.3,7.6 16.1,8.5 16.5,9.9 15.2,9 13.9,9.9 14.3,8.5 13.1,7.6 14.6,7.6"
            fill="#FFFFFF"
          />
        </>
      );

    // India
    case "IND":
      return (
        <>
          <rect width="24" height="5.34" fill="#FF9933" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.66" width="24" height="5.34" fill="#138808" />
          <circle cx="12" cy="8" r="2" fill="none" stroke="#000080" strokeWidth="0.7" />
          <circle cx="12" cy="8" r="0.5" fill="#000080" />
        </>
      );

    // China
    case "CHN":
      return (
        <>
          <rect width="24" height="16" fill="#DE2910" />
          <polygon
            points="4.8,2.6 5.5,4.6 7.6,4.6 5.9,5.8 6.5,7.8 4.8,6.6 3.1,7.8 3.7,5.8 2,4.6 4.1,4.6"
            fill="#FFDE00"
          />
          <circle cx="9.3" cy="2.6" r="0.65" fill="#FFDE00" />
          <circle cx="10.6" cy="4.2" r="0.65" fill="#FFDE00" />
          <circle cx="10.6" cy="6.2" r="0.65" fill="#FFDE00" />
          <circle cx="9.3" cy="7.8" r="0.65" fill="#FFDE00" />
        </>
      );

    // Portugal
    case "POR":
      return (
        <>
          <rect width="9.6" height="16" fill="#006600" />
          <rect x="9.6" width="14.4" height="16" fill="#FF0000" />
          <circle cx="9.6" cy="8" r="3" fill="#FFCC00" />
          <rect x="8.3" y="6.6" width="2.6" height="2.8" rx="0.6" fill="#FF0000" />
          <rect x="8.9" y="7.2" width="1.4" height="1.6" fill="#FFFFFF" />
        </>
      );

    // Hungary
    case "HUN":
      return (
        <>
          <rect width="24" height="5.34" fill="#CE2939" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.66" width="24" height="5.34" fill="#477050" />
        </>
      );

    // Argentina
    case "ARG":
      return (
        <>
          <rect width="24" height="5.34" fill="#74ACDF" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.66" width="24" height="5.34" fill="#74ACDF" />
          <circle cx="12" cy="8" r="1.6" fill="#F6B40E" />
        </>
      );

    // Kenya
    case "KEN":
      return (
        <>
          <rect width="24" height="4.8" fill="#111111" />
          <rect y="4.8" width="24" height="0.9" fill="#FFFFFF" />
          <rect y="5.7" width="24" height="4.6" fill="#BB0000" />
          <rect y="10.3" width="24" height="0.9" fill="#FFFFFF" />
          <rect y="11.2" width="24" height="4.8" fill="#006600" />
          <ellipse cx="12" cy="8" rx="2" ry="3.4" fill="#BB0000" stroke="#FFFFFF" strokeWidth="0.6" />
          <ellipse cx="12" cy="8" rx="0.7" ry="1.8" fill="#111111" />
        </>
      );

    // South Africa
    case "RSA":
      return (
        <>
          <rect width="24" height="8" fill="#E03C31" />
          <rect y="8" width="24" height="8" fill="#001489" />
          <path d="M0,0 L10.5,8 L0,16" fill="#111111" stroke="#FFB81C" strokeWidth="1.6" />
          <path
            d="M0,0 L10.5,8 L24,8 M0,16 L10.5,8"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.8"
          />
          <path
            d="M0,0 L10.5,8 L24,8 M0,16 L10.5,8"
            fill="none"
            stroke="#007749"
            strokeWidth="2.4"
          />
          <polygon points="0,2.5 7,8 0,13.5" fill="#111111" />
        </>
      );

    // Spain
    case "ESP":
      return (
        <>
          <rect width="24" height="4" fill="#AA151B" />
          <rect y="4" width="24" height="8" fill="#F1BF00" />
          <rect y="12" width="24" height="4" fill="#AA151B" />
          <rect x="6" y="6" width="2.8" height="4" rx="0.5" fill="#AA151B" />
        </>
      );

    // Latvia
    case "LVA":
      return (
        <>
          <rect width="24" height="6.4" fill="#9E3039" />
          <rect y="6.4" width="24" height="3.2" fill="#FFFFFF" />
          <rect y="9.6" width="24" height="6.4" fill="#9E3039" />
        </>
      );

    // Lithuania
    case "LTU":
      return (
        <>
          <rect width="24" height="5.34" fill="#FDB913" />
          <rect y="5.33" width="24" height="5.34" fill="#006A44" />
          <rect y="10.66" width="24" height="5.34" fill="#C1272D" />
        </>
      );

    default:
      return (
        <>
          <rect width="24" height="16" fill="#1E293B" />
          <circle cx="12" cy="8" r="4" fill="#00C853" />
        </>
      );
  }
}

export function CountryFlag({ code, title, size = "sm", className = "" }: CountryFlagProps) {
  const normalized = (code ?? "").toUpperCase();
  return (
    <svg
      viewBox="0 0 24 16"
      role="img"
      aria-label={title ?? normalized}
      className={`inline-block shrink-0 rounded-[2px] shadow-xs ring-1 ring-white/20 ${SIZE_CLASSES[size]} ${className}`}
    >
      {title && <title>{title}</title>}
      {renderFlagSvg(normalized)}
    </svg>
  );
}
