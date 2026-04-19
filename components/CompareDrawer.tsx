"use client";

import { useMemo, useState } from "react";
import { X, GitCompareArrows, Check, CornerDownLeft, GripVertical, ArrowLeftRight } from "lucide-react";
import type { ComponentBlock, LabellingDoc } from "@/lib/data";
import { reuseTone } from "@/lib/data";

export function CompareDrawer({
  title,
  smpcDoc,
  smpcComponent,
  ccdsDoc,
  ccdsComponent,
  onApply,
  onClose,
}: {
  title: string;
  smpcDoc: LabellingDoc;
  smpcComponent: ComponentBlock;
  ccdsDoc: LabellingDoc;
  ccdsComponent: ComponentBlock;
  onApply: () => void;
  onClose: () => void;
}) {
  const [working, setWorking] = useState<string[]>(smpcComponent.paragraphs);
  const [dragOver, setDragOver] = useState<number | null>(null);

  const diff = useMemo(() => diffParas(working, ccdsComponent.paragraphs), [working, ccdsComponent.paragraphs]);

  function onDropAt(target: number, payload: string) {
    setWorking((prev) => {
      const copy = [...prev];
      copy.splice(target, 0, payload);
      return copy;
    });
    setDragOver(null);
  }

  function replaceAll() {
    setWorking([...ccdsComponent.paragraphs]);
  }

  const allMatched = working.join("\n") === ccdsComponent.paragraphs.join("\n");

  return (
    <div className="fixed inset-0 z-40 bg-ink-900/40 flex items-stretch justify-center">
      <div className="absolute inset-6 bg-white rounded-xl shadow-2xl flex flex-col overflow-hidden">
        <header className="h-14 px-5 flex items-center gap-3 border-b border-ink-200">
          <GitCompareArrows className="w-5 h-5 text-brand-700" />
          <div>
            <div className="font-semibold text-ink-900">{title}</div>
            <div className="text-xs text-ink-500">
              Drag paragraphs from the CCDS (left) into your SmPC draft (right), or apply all at once.
            </div>
          </div>
          <div className="flex-1" />
          <button onClick={replaceAll} className="btn-secondary">
            <ArrowLeftRight className="w-4 h-4" />
            Replace with CCDS
          </button>
          <button
            onClick={onApply}
            className="btn-primary"
            disabled={!allMatched}
            title={allMatched ? "Save draft" : "Reconcile all paragraphs first or click Replace with CCDS"}
          >
            <Check className="w-4 h-4" />
            Apply & close
          </button>
          <button className="btn-ghost !p-2" onClick={onClose} aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="px-5 py-2 border-b border-ink-200 flex items-center gap-4 text-xs text-ink-500 bg-ink-50">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-[rgba(4,120,87,0.35)]" />
            Added from CCDS
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-[rgba(194,120,3,0.35)]" />
            Changed wording
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-[rgba(190,18,60,0.25)]" />
            Missing in SmPC
          </div>
        </div>

        <div className="flex-1 grid grid-cols-2 min-h-0">
          {/* CCDS side (source) */}
          <div className="border-r border-ink-200 flex flex-col min-h-0">
            <PaneHeader
              label="Source of truth"
              title={ccdsDoc.title}
              sub={`CCDS ${ccdsDoc.version} · §${ccdsComponent.code} ${ccdsComponent.title}`}
              reuseBadge={null}
              tone="brand"
            />
            <div className="flex-1 overflow-auto p-5 bg-white">
              <ol className="space-y-3">
                {ccdsComponent.paragraphs.map((p, i) => {
                  const status = diff.ccds[i];
                  const cls =
                    status === "add" ? "diff-add" : status === "chg" ? "diff-chg" : "";
                  return (
                    <li
                      key={i}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", p);
                        e.dataTransfer.effectAllowed = "copy";
                      }}
                      className={`group flex gap-2 rounded-lg p-3 border border-ink-200 bg-white hover:border-brand-300 cursor-grab active:cursor-grabbing ${cls}`}
                    >
                      <GripVertical className="w-4 h-4 text-ink-400 mt-0.5 shrink-0" />
                      <div className="flex-1 text-[15px] leading-relaxed text-ink-800 font-serif">{p}</div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          {/* SmPC draft side (target) */}
          <div className="flex flex-col min-h-0">
            <PaneHeader
              label="Working draft"
              title={smpcDoc.title}
              sub={`${smpcDoc.version} · §${smpcComponent.code} ${smpcComponent.title}`}
              reuseBadge={smpcComponent.reuse ?? null}
              tone="ink"
            />
            <div className="flex-1 overflow-auto p-5 bg-ink-50/50">
              <ol className="space-y-3">
                <DropSlot
                  index={0}
                  over={dragOver === 0}
                  onDragOver={() => setDragOver(0)}
                  onLeave={() => setDragOver(null)}
                  onDrop={(p) => onDropAt(0, p)}
                />
                {working.map((p, i) => {
                  const status = diff.smpc[i];
                  const cls =
                    status === "del" ? "diff-del" : status === "chg" ? "diff-chg" : "";
                  return (
                    <div key={i}>
                      <div className={`group rounded-lg p-3 border border-ink-200 bg-white flex gap-2 ${cls}`}>
                        <div className="flex-1 text-[15px] leading-relaxed text-ink-800 font-serif">{p}</div>
                        <button
                          className="btn-ghost !p-1 opacity-0 group-hover:opacity-100"
                          onClick={() =>
                            setWorking((prev) => prev.filter((_, idx) => idx !== i))
                          }
                          aria-label="Remove paragraph"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <DropSlot
                        index={i + 1}
                        over={dragOver === i + 1}
                        onDragOver={() => setDragOver(i + 1)}
                        onLeave={() => setDragOver(null)}
                        onDrop={(pp) => onDropAt(i + 1, pp)}
                      />
                    </div>
                  );
                })}
              </ol>
              {!allMatched && (
                <div className="mt-4 text-xs text-ink-500 flex items-center gap-1.5">
                  <CornerDownLeft className="w-3.5 h-3.5" />
                  Drop zones appear between paragraphs. You can also use <b>Replace with CCDS</b> to accept all
                  changes in one click.
                </div>
              )}
              {allMatched && (
                <div className="mt-4 rounded-md bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-800 flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  Working draft is fully aligned with CCDS §{ccdsComponent.code}.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PaneHeader({
  label,
  title,
  sub,
  reuseBadge,
  tone,
}: {
  label: string;
  title: string;
  sub: string;
  reuseBadge: import("@/lib/data").ReuseKind | null;
  tone: "brand" | "ink";
}) {
  const toneCls = tone === "brand" ? "bg-brand-50" : "bg-ink-50";
  return (
    <div className={`px-5 py-3 border-b border-ink-200 ${toneCls}`}>
      <div className="field-label">{label}</div>
      <div className="flex items-center gap-2 mt-0.5">
        <div className="font-semibold text-ink-900 text-sm">{title}</div>
        {reuseBadge && <span className={`pill ${reuseTone(reuseBadge).cls}`}>{reuseTone(reuseBadge).label}</span>}
      </div>
      <div className="text-xs text-ink-500">{sub}</div>
    </div>
  );
}

function DropSlot({
  index,
  over,
  onDragOver,
  onLeave,
  onDrop,
}: {
  index: number;
  over: boolean;
  onDragOver: () => void;
  onLeave: () => void;
  onDrop: (payload: string) => void;
}) {
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
        onDragOver();
      }}
      onDragLeave={onLeave}
      onDrop={(e) => {
        e.preventDefault();
        onDrop(e.dataTransfer.getData("text/plain"));
      }}
      className={
        "drag-target h-7 rounded-md flex items-center justify-center text-[11px] text-ink-400 " +
        (over ? "drag-over text-brand-700" : "")
      }
      aria-label={`Drop position ${index}`}
    >
      {over ? "Release to insert here" : "— drop here —"}
    </div>
  );
}

/* Very light paragraph-level diff marker (presentation only). */
function diffParas(smpc: string[], ccds: string[]): { smpc: ("same" | "chg" | "del")[]; ccds: ("same" | "chg" | "add")[] } {
  const smpcSet = new Set(smpc);
  const ccdsSet = new Set(ccds);
  const smpcStatus = smpc.map<"same" | "chg" | "del">((p) => (ccdsSet.has(p) ? "same" : "chg"));
  const ccdsStatus = ccds.map<"same" | "chg" | "add">((p) => (smpcSet.has(p) ? "same" : "add"));
  return { smpc: smpcStatus, ccds: ccdsStatus };
}
