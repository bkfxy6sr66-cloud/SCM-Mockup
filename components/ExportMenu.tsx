"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileText, FileType2, Braces, ChevronDown } from "lucide-react";

export function ExportMenu({ docId, variant = "primary" }: { docId: string; variant?: "primary" | "secondary" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const items = [
    { label: "Microsoft Word (.docx)", href: `/api/export/word/${docId}`, icon: FileText },
    { label: "Portable Document Format (.pdf)", href: `/api/export/pdf/${docId}`, icon: FileType2 },
    { label: "FHIR ePI (XML, IG 1.0.0)", href: `/api/export/fhir/${docId}`, icon: Braces },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        className={variant === "primary" ? "btn-secondary" : "btn-secondary"}
        onClick={() => setOpen((v) => !v)}
      >
        <Download className="w-4 h-4" />
        Export
        <ChevronDown className="w-3 h-3" />
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-72 card p-1 z-20">
          {items.map((it) => (
            <a
              key={it.label}
              href={it.href}
              onClick={() => setOpen(false)}
              className="flex items-start gap-3 px-3 py-2 rounded-md hover:bg-ink-50 text-sm text-ink-800"
            >
              <it.icon className="w-4 h-4 mt-0.5 text-brand-700" />
              <div>
                <div className="font-medium">{it.label}</div>
                <div className="text-[11px] text-ink-500">
                  {it.label.includes("Word") && "Editable Office Open XML bundle"}
                  {it.label.includes("PDF") && "Print-ready Annex I rendering"}
                  {it.label.includes("FHIR") && "Electronic Product Information (ePI) Bundle"}
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
