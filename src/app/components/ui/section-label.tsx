import React from "react";

export function SectionLabel({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 mb-14 lg:mb-20">
      <span className="text-[#8E6C2A] text-xs font-bold tracking-[0.22em] uppercase">
        {label}
      </span>
      <div
        className="h-px w-12"
        style={{
          background:
            "linear-gradient(90deg, rgba(184,142,61,0.75) 0%, rgba(184,142,61,0.12) 100%)",
        }}
      />
    </div>
  );
}
