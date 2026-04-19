import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ChevronRight, ClipboardList, AlertCircle, BookOpenCheck, ShieldCheck, FileText } from "lucide-react";
import {
  getDocument,
  getCcdsForProduct,
  reuseTone,
  statusTone,
  docTypeLabel,
} from "@/lib/data";
import { ExportMenu } from "@/components/ExportMenu";

export default function PilPage({ params }: { params: { docId: string } }) {
  const bundle = getDocument(params.docId);
  if (!bundle) return notFound();
  const { product, doc } = bundle;
  const ccds = getCcdsForProduct(product.id);

  const verbatim = doc.components.filter((c) => c.reuse === "verbatim").length;
  const derivative = doc.components.filter((c) => c.reuse === "derivative").length;
  const created = doc.components.filter((c) => c.reuse === "new").length;

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      {/* Header */}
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
            <span className={`pill ${statusTone(doc.status)}`}>{doc.status}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ExportMenu docId={doc.id} />
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Reuse summary */}
        <aside className="w-72 shrink-0 border-r border-ink-200 bg-white overflow-auto">
          <div className="px-4 py-3 border-b border-ink-200">
            <div className="field-label">Reuse analytics</div>
          </div>
          <div className="p-4 space-y-3 text-sm">
            <ReuseStat label="Verbatim reuse" value={verbatim} tone="emerald" />
            <ReuseStat label="Derivative reuse" value={derivative} tone="sky" />
            <ReuseStat label="Newly created" value={created} tone="brand" />
            <div className="pt-3 mt-3 border-t border-ink-200 text-xs text-ink-500">
              Sections are traced to the CCDS source-of-truth. Verbatim re-use preserves exact wording,
              derivative re-use adapts wording (e.g. for patient readability).
            </div>
          </div>
          {ccds && (
            <div className="px-4 py-3 border-t border-ink-200">
              <div className="field-label">Linked source</div>
              <Link href={`/editor/${ccds.id}`} className="mt-1 flex items-center gap-2 text-sm text-brand-700 hover:underline">
                <ClipboardList className="w-4 h-4" />
                {ccds.title}
              </Link>
              <div className="text-xs text-ink-500 mt-0.5">{ccds.version}</div>
            </div>
          )}
        </aside>

        {/* Document canvas */}
        <section className="flex-1 min-w-0 overflow-auto bg-ink-50">
          <div className="max-w-3xl mx-auto my-6 mb-24">
            <div className="card">
              <div className="px-8 py-10 font-serif">
                <div className="text-center">
                  <div className="field-label text-emerald-700">Package Leaflet · Information for the user</div>
                  <h2 className="text-2xl font-semibold text-ink-900 mt-1">
                    {product.name} {product.strength} {product.form.toLowerCase()}
                  </h2>
                  <div className="text-sm text-ink-500 font-sans mt-1">{product.inn}</div>
                </div>
                <div className="mt-6 rounded-md bg-ink-50 border border-ink-200 p-3 font-sans text-xs text-ink-600">
                  Read all of this leaflet carefully before you start taking this medicine because it contains
                  important information for you.
                </div>
                {doc.components.map((c) => {
                  const srcMatch =
                    ccds && c.sourceCcdsId
                      ? ccds.components.find((x) => x.id === c.sourceCcdsId)
                      : undefined;
                  return (
                    <section key={c.id} className="mt-8">
                      <div className="flex items-center gap-2 font-sans">
                        <span className="field-label">§{c.code}</span>
                        <span className={`pill ${reuseTone(c.reuse).cls}`}>{reuseTone(c.reuse).label}</span>
                        {srcMatch && (
                          <span className="pill bg-ink-50 text-ink-600 border border-ink-200">
                            <BookOpenCheck className="w-3 h-3" />
                            from CCDS §{srcMatch.code}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-semibold text-ink-900 mt-2">{c.title}</h3>
                      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-ink-800">
                        {c.paragraphs.map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                      </div>
                      {c.changeNote && (
                        <div className="mt-3 rounded-md bg-ink-50 border border-ink-200 p-2.5 font-sans text-xs text-ink-600 flex gap-2">
                          <AlertCircle className="w-3.5 h-3.5 mt-0.5 text-ink-500" />
                          {c.changeNote}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Inspector */}
        <aside className="w-80 shrink-0 border-l border-ink-200 bg-white overflow-auto">
          <div className="px-4 py-3 border-b border-ink-200">
            <div className="field-label">Document properties</div>
          </div>
          <div className="p-4 space-y-3 text-sm">
            <Row icon={<FileText className="w-4 h-4 text-ink-500" />} label="Type" value={docTypeLabel(doc.type)} />
            <Row icon={<ShieldCheck className="w-4 h-4 text-ink-500" />} label="Version" value={doc.version} />
            <Row icon={<AlertCircle className="w-4 h-4 text-ink-500" />} label="Status" value={<span className={`pill ${statusTone(doc.status)}`}>{doc.status}</span>} />
            <div>
              <div className="field-label">Last updated</div>
              <div className="mt-1 text-ink-700">
                {new Date(doc.updatedAt).toLocaleString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>
            <div className="rounded-lg border border-ink-200 p-3">
              <div className="font-semibold text-ink-800 text-sm">Export formats</div>
              <p className="text-xs text-ink-600 mt-1">
                Open the <b>Export</b> menu above to download this PIL as Word, PDF or as ePI in FHIR XML
                format (EU IG 1.0.0).
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function ReuseStat({ label, value, tone }: { label: string; value: number; tone: "emerald" | "sky" | "brand" }) {
  const cls =
    tone === "emerald"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : tone === "sky"
      ? "bg-sky-50 text-sky-700 border-sky-200"
      : "bg-brand-50 text-brand-700 border-brand-200";
  return (
    <div className={`rounded-lg border p-3 flex items-center justify-between ${cls}`}>
      <span className="text-sm font-medium">{label}</span>
      <span className="text-lg font-semibold">{value}</span>
    </div>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 field-label">
        {icon}
        {label}
      </div>
      <div className="mt-1 text-ink-700">{value}</div>
    </div>
  );
}
