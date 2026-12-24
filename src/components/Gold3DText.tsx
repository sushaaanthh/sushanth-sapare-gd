import React from "react";

export type Gold3DTier = "display" | "subheading" | "label" | "label-light";

interface Gold3DTextProps {
  children: React.ReactNode;
  tier?: Gold3DTier;
  className?: string;
}

/**
 * Renders dimensional 3D metallic champagne-gold lettering with a stacked
 * machined bronze-gold extrusion layer behind the metallic front face.
 * Follows exact glyph geometry without rectangular shadow artifacts.
 */
export const Gold3DText: React.FC<Gold3DTextProps> = ({
  children,
  tier = "display",
  className = "",
}) => {
  return (
    <span className={`gold-3d ${className}`.trim()} data-tier={tier}>
      <span className="gold-3d__extrude" aria-hidden="true">
        {children}
      </span>
      <span className="gold-3d__face">{children}</span>
    </span>
  );
};

export default Gold3DText;
