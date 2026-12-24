import React from "react";

export function SectionLabel({ label }: { label: string }) {
  return (
    <div className="mb-14 lg:mb-20">
      <div
        className="inline-flex items-center gap-3"
        data-kintsugi-occlude
        data-kintsugi-radius="4"
      >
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
    </div>
  );
}
