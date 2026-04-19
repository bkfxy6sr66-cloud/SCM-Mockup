import Link from "next/link";
import {
  PRODUCTS,
  docTypeLabel,
  statusTone,
  type DocType,
  type LabellingDoc,
  type Product,
} from "@/lib/data";
import {
  FileText,
  Globe2,
  CircleDot,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  ClipboardList,
  Languages,
} from "lucide-react";

export default function DashboardPage() {
  const totalDocs = PRODUCTS.reduce((n, p) => n + p.documents.length, 0);
  const updated = PRODUCTS.flatMap((p) => p.documents).filter((d) => d.status === "Updated").length;
  const approved = PRODUCTS.flatMap((p) => p.documents).filter(
    (d) => d.status === "Effective" || d.status === "Approved"
  ).length;

  return (
    <div className="px-8 py-7 max-w-[1400px] mx-auto">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">Labelling Dashboard</h1>
          <p className="text-sm text-ink-500 mt-1">
            Structured content overview across products, regions and document types.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary">
            <ClipboardList className="w-4 h-4" />
            Change requests
          </button>
          <button className="btn-primary">
            <FileText className="w-4 h-4" />
            New document
          </button>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Kpi label="Products" value={String(PRODUCTS.length)} tone="brand" icon={<CircleDot className="w-4 h-4" />} />
        <Kpi label="Labelling documents" value={String(totalDocs)} tone="ink" icon={<FileText className="w-4 h-4" />} />
        <Kpi
          label="Pending updates"
          value={String(updated)}
          tone="amber"
          icon={<AlertCircle className="w-4 h-4" />}
        />
        <Kpi
          label="Effective / Approved"
          value={String(approved)}
          tone="emerald"
          icon={<CheckCircle2 className="w-4 h-4" />}
        />
      </div>

      <div className="space-y-5">
        {PRODUCTS.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

function Kpi({
  label,
  value,
  tone,
  icon,
}: {
  label: string;
  value: string;
  tone: "brand" | "ink" | "amber" | "emerald";
  icon: React.ReactNode;
}) {
  const toneCls: Record<string, string> = {
    brand: "bg-brand-50 text-brand-700",
    ink: "bg-ink-100 text-ink-700",
    amber: "bg-amber-50 text-amber-700",
    emerald: "bg-emerald-50 text-emerald-700",
  };
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <span className="field-label">{label}</span>
        <span className={`w-7 h-7 rounded-md flex items-center justify-center ${toneCls[tone]}`}>{icon}</span>
      </div>
      <div className="mt-2 text-2xl font-semibold text-ink-900">{value}</div>
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  return (
    <div className="card overflow-hidden">
      <div className="px-5 py-4 flex items-center gap-4 border-b border-ink-200">
        <div className="w-11 h-11 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center">
          <span className="font-semibold">{product.name.slice(0, 2).toUpperCase()}</span>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-ink-900">{product.name}</h2>
            <span className="pill bg-ink-100 text-ink-700">{product.strength}</span>
            <span className="pill bg-ink-100 text-ink-700">{product.form}</span>
          </div>
          <div className="text-sm text-ink-500">
            INN: <span className="text-ink-700">{product.inn}</span> · ATC{" "}
            <span className="text-ink-700">{product.atc}</span> · {product.therapeuticArea}
          </div>
        </div>
        <div className="text-right text-xs text-ink-500">
          <div>MAH</div>
          <div className="text-ink-700">{product.marketingAuthorisationHolder}</div>
        </div>
      </div>
      <div className="divide-y divide-ink-200">
        {product.documents.map((doc) => (
          <DocRow key={doc.id} doc={doc} />
        ))}
      </div>
    </div>
  );
}

function DocRow({ doc }: { doc: LabellingDoc }) {
  const href = routeForDoc(doc);
  const updated = doc.status === "Updated";
  const language = doc.language;
  return (
    <Link
      href={href}
      className="grid grid-cols-12 items-center gap-4 px-5 py-3 hover:bg-ink-50 transition-colors"
    >
      <div className="col-span-5 flex items-center gap-3 min-w-0">
        <span className={`w-8 h-8 rounded-md flex items-center justify-center ${docTypeBadge(doc.type)}`}>
          {docIcon(doc.type)}
        </span>
        <div className="min-w-0">
          <div className="font-medium text-ink-900 truncate">{doc.title}</div>
          <div className="text-xs text-ink-500">
            {docTypeLabel(doc.type)} · {doc.owner}
          </div>
        </div>
      </div>
      <div className="col-span-2 text-sm text-ink-700 flex items-center gap-2">
        <Languages className="w-3.5 h-3.5 text-ink-400" />
        {language}
        <span className="text-ink-400">·</span>
        <span className="text-ink-500">{doc.version}</span>
      </div>
      <div className="col-span-2">
        <span className={`pill ${statusTone(doc.status)}`}>
          {updated && <AlertCircle className="w-3 h-3" />}
          {doc.status}
        </span>
      </div>
      <div className="col-span-2 text-xs text-ink-500">
        Updated {new Date(doc.updatedAt).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })}
      </div>
      <div className="col-span-1 text-right">
        <ArrowUpRight className="w-4 h-4 text-ink-400 inline" />
      </div>
    </Link>
  );
}

function routeForDoc(d: LabellingDoc): string {
  if (d.type === "PIL_EU_EN") return `/pil/${d.id}`;
  if (d.type === "CCDS") return `/editor/${d.id}`;
  return `/editor/${d.id}`;
}

function docTypeBadge(t: DocType): string {
  switch (t) {
    case "CCDS": return "bg-brand-50 text-brand-700";
    case "SMPC_EU_EN": return "bg-sky-50 text-sky-700";
    case "SMPC_DE": return "bg-sky-50 text-sky-700";
    case "SMPC_FR": return "bg-sky-50 text-sky-700";
    case "PIL_EU_EN": return "bg-emerald-50 text-emerald-700";
  }
}

function docIcon(t: DocType) {
  if (t === "PIL_EU_EN") return <Globe2 className="w-4 h-4" />;
  if (t === "CCDS") return <ClipboardList className="w-4 h-4" />;
  return <FileText className="w-4 h-4" />;
}
