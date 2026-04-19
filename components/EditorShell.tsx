"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  GitCompareArrows,
  History,
  Share2,
  Save,
  Check,
  AlertCircle,
  BookOpenCheck,
  ShieldCheck,
  FileText,
  Clock,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import {
  type LabellingDoc,
  type Product,
  type ComponentBlock,
  reuseTone,
  statusTone,
  docTypeLabel,
} from "@/lib/data";
import { CompareDrawer } from "./CompareDrawer";
import { ExportMenu } from "./ExportMenu";

export function EditorShell({
  product,
  doc,
  ccds,
}: {
  product: Product;
  doc: LabellingDoc;
  ccds?: LabellingDoc;
}) {
  const [components, setComponents] = useState<ComponentBlock[]>(doc.components);
  const firstUpdated = useMemo(
    () => components.find((c) => c.change === "updated") ?? components[0],
    // initial selection only
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const [selectedId, setSelectedId] = useState<string>(firstUpdated?.id ?? components[0].id);
  const [compareOpen, setCompareOpen] = useState(false);

  const selected = components.find((c) => c.id === selectedId)!;
  const ccdsMatch =
    ccds && selected.sourceCcdsId
      ? ccds.components.find((c) => c.id === selected.sourceCcdsId)
      : undefined;

  function applyCcds(ccdsComponent: ComponentBlock) {
    setComponents((prev) =>
      prev.map((c) =>
        c.id === selected.id
          ? {
              ...c,
              paragraphs: [...ccdsComponent.paragraphs],
              change: "none",
              changeNote: undefined,
            }
          : c
      )
    );
  }

  const updatedCount = components.filter((c) => c.change === "updated").length;

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      {/* Doc header */}
      <div className="px-6 py-4 bg-white border-b border-ink-200 flex items-center gap-4">
        <Link href="/" className="btn-ghost !p-2" aria-label="Back">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="text-xs text-ink-500 flex items-center gap-1.5">
            <span>{product.name}</span>
            <ChevronRight className="w-3 h-3" />
            <span>{docTypeLabel(doc.type)}</span>
            <ChevronRight className="w-3 h-3" />
            <span>{doc.version}</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-ink-900 truncate">{doc.title}</h1>
            <span className={`pill ${statusTone(doc.status)}`}>
              {doc.status === "Updated" && <AlertCircle className="w-3 h-3" />}
              {doc.status}
            </span>
            {updatedCount > 0 && (
              <span className="pill bg-amber-50 text-amber-700 border border-amber-200">
                {updatedCount} component{updatedCount > 1 ? "s" : ""} flagged
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary">
            <History className="w-4 h-4" />
            History
          </button>
          <button className="btn-secondary">
            <Share2 className="w-4 h-4" />
            Share
          </button>
          <ExportMenu docId={doc.id} />
          <button className="btn-primary">
            <Save className="w-4 h-4" />
            Save
          </button>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Outline (left) */}
        <aside className="w-72 shrink-0 border-r border-ink-200 bg-white overflow-auto">
          <div className="px-4 py-3 border-b border-ink-200">
            <div className="field-label">QRD Outline</div>
            <div className="text-xs text-ink-500 mt-0.5">Annex I – Summary of Product Characteristics</div>
          </div>
          <ul className="p-2">
            {components.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => setSelectedId(c.id)}
                  className={
                    "w-full text-left px-3 py-2 rounded-lg flex items-start gap-2 text-sm " +
                    (c.id === selectedId
                      ? "bg-brand-50 text-brand-800"
                      : "hover:bg-ink-50 text-ink-800")
                  }
                >
                  <span className="mt-0.5 w-10 shrink-0 text-[11px] font-semibold tracking-wide text-ink-500">
                    §{c.code}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block truncate">{c.title}</span>
                    <span className="flex items-center gap-1 mt-1">
                      {c.change === "updated" && (
                        <span className="pill bg-amber-50 text-amber-700 border border-amber-200">
                          <AlertCircle className="w-3 h-3" />
                          updated
                        </span>
                      )}
                      {c.reuse && (
                        <span className={`pill ${reuseTone(c.reuse).cls}`}>{reuseTone(c.reuse).label}</span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {/* Editor canvas (middle) */}
        <section className="flex-1 min-w-0 overflow-auto bg-ink-50">
          <div className="max-w-3xl mx-auto my-6 mb-24">
            <div className="card">
              <div className="px-8 py-10 font-serif">
                <div className="text-center">
                  <div className="field-label text-brand-700">Summary of Product Characteristics</div>
                  <h2 className="text-2xl font-semibold text-ink-900 mt-1">{product.name} {product.strength}</h2>
                  <div className="text-sm text-ink-500 font-sans mt-1">{product.form}</div>
                </div>
                <hr className="my-6 border-ink-200" />
                {components.map((c) => (
                  <ComponentView
                    key={c.id}
                    c={c}
                    selected={c.id === selectedId}
                    onSelect={() => setSelectedId(c.id)}
                    onOpenCompare={() => {
                      setSelectedId(c.id);
                      setCompareOpen(true);
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Inspector (right) */}
        <aside className="w-80 shrink-0 border-l border-ink-200 bg-white overflow-auto">
          <div className="px-4 py-3 border-b border-ink-200">
            <div className="field-label">Component Inspector</div>
            <div className="text-sm font-medium text-ink-900 mt-0.5">
              §{selected.code} {selected.title}
            </div>
          </div>
          <div className="p-4 space-y-4 text-sm">
            <InspectorRow
              icon={<ShieldCheck className="w-4 h-4 text-ink-500" />}
              label="Reuse"
              value={
                selected.reuse ? (
                  <span className={`pill ${reuseTone(selected.reuse).cls}`}>
                    {reuseTone(selected.reuse).label}
                  </span>
                ) : (
                  <span className="text-ink-500">Unlinked</span>
                )
              }
            />
            <InspectorRow
              icon={<BookOpenCheck className="w-4 h-4 text-ink-500" />}
              label="Source of truth"
              value={
                selected.sourceCcdsId && ccds ? (
                  <span className="text-ink-700">
                    {ccds.title} · §{ccdsMatch?.code ?? selected.code}
                  </span>
                ) : (
                  <span className="text-ink-500">Locally authored</span>
                )
              }
            />
            <InspectorRow
              icon={<Clock className="w-4 h-4 text-ink-500" />}
              label="Last modified"
              value={<span className="text-ink-700">{new Date(doc.updatedAt).toLocaleString("en-GB")}</span>}
            />
            <InspectorRow
              icon={<FileText className="w-4 h-4 text-ink-500" />}
              label="QRD section"
              value={<span className="text-ink-700">Annex I §{selected.code}</span>}
            />

            {selected.change === "updated" && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 text-amber-700 shrink-0" />
                  <div>
                    <div className="font-semibold text-amber-900 text-sm">CCDS update available</div>
                    <p className="text-xs text-amber-900/80 mt-1">{selected.changeNote}</p>
                    <button
                      className="btn-primary mt-3 !py-1.5 !text-xs"
                      onClick={() => setCompareOpen(true)}
                    >
                      <GitCompareArrows className="w-3.5 h-3.5" />
                      Update from CCDS
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-lg border border-ink-200 p-3">
              <div className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 mt-0.5 text-brand-700 shrink-0" />
                <div>
                  <div className="font-semibold text-ink-800 text-sm">Consistency checks</div>
                  <ul className="text-xs text-ink-600 mt-1 space-y-1">
                    <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600" /> QRD section code valid</li>
                    <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600" /> No forbidden claims detected</li>
                    <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600" /> Translations in sync across DE/FR</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {compareOpen && ccdsMatch && (
        <CompareDrawer
          title={`Update §${selected.code} from CCDS`}
          smpcDoc={doc}
          smpcComponent={selected}
          ccdsDoc={ccds!}
          ccdsComponent={ccdsMatch}
          onClose={() => setCompareOpen(false)}
          onApply={() => {
            applyCcds(ccdsMatch);
            setCompareOpen(false);
          }}
        />
      )}
    </div>
  );
}

function ComponentView({
  c,
  selected,
  onSelect,
  onOpenCompare,
}: {
  c: ComponentBlock;
  selected: boolean;
  onSelect: () => void;
  onOpenCompare: () => void;
}) {
  return (
    <section
      id={c.id}
      onClick={onSelect}
      className={
        "relative -mx-8 px-8 py-6 cursor-pointer " +
        (selected ? "component-selected" : c.change === "updated" ? "component-updated" : "")
      }
    >
      <div className="flex items-center gap-2 font-sans">
        <span className="field-label">§{c.code}</span>
        {c.reuse && (
          <span className={`pill ${reuseTone(c.reuse).cls}`}>{reuseTone(c.reuse).label}</span>
        )}
        {c.change === "updated" && (
          <span className="pill bg-amber-50 text-amber-700 border border-amber-200">
            <AlertCircle className="w-3 h-3" />
            update available
          </span>
        )}
        <div className="flex-1" />
        {c.change === "updated" && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenCompare();
            }}
            className="btn-primary !py-1.5 !text-xs"
          >
            <GitCompareArrows className="w-3.5 h-3.5" />
            Update
          </button>
        )}
      </div>
      <h3 className="text-lg font-semibold text-ink-900 mt-2">{c.title}</h3>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-ink-800">
        {c.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </section>
  );
}

function InspectorRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 field-label">
        {icon}
        {label}
      </div>
      <div className="mt-1">{value}</div>
    </div>
  );
}
