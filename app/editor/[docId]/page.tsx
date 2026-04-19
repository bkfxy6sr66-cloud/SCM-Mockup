import { notFound } from "next/navigation";
import { getDocument, getCcdsForProduct } from "@/lib/data";
import { EditorShell } from "@/components/EditorShell";

export default function EditorPage({ params }: { params: { docId: string } }) {
  const bundle = getDocument(params.docId);
  if (!bundle) return notFound();
  const ccds = getCcdsForProduct(bundle.product.id);
  return <EditorShell product={bundle.product} doc={bundle.doc} ccds={ccds} />;
}
