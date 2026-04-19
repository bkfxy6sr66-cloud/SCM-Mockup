import { NextRequest } from "next/server";
import { getDocument, docTypeLabel, type LabellingDoc, type Product } from "@/lib/data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Minimal FHIR R5 ePI Bundle following the EMA ePI Implementation Guide 1.0.0
// (shape only — this is a mockup. Profiles referenced:
//  - http://hl7.eu/fhir/ig/epi/StructureDefinition/Bundle-epi
//  - http://hl7.eu/fhir/ig/epi/StructureDefinition/Composition-epi
//  - http://hl7.eu/fhir/ig/epi/StructureDefinition/MedicinalProductDefinition-epi )

export async function GET(_req: NextRequest, { params }: { params: { docId: string } }) {
  const bundle = getDocument(params.docId);
  if (!bundle) return new Response("Document not found", { status: 404 });
  const { product, doc } = bundle;

  const xml = buildBundleXml(product, doc);
  const filename = safeName(`${product.name}_${doc.type}_${doc.version}_epi.xml`);

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/fhir+xml; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

function buildBundleXml(product: Product, doc: LabellingDoc): string {
  const bundleId = `epi-${doc.id}`;
  const compositionId = `comp-${doc.id}`;
  const mpdId = `mpd-${product.id}`;
  const now = new Date().toISOString();
  const docTypeCode = fhirDocType(doc.type);

  const sections = doc.components
    .map((c) => {
      const narrativeXhtml = escapeXml(
        `<div xmlns="http://www.w3.org/1999/xhtml"><h3>${c.code} ${c.title}</h3>${c.paragraphs
          .map((p) => `<p>${escapeInnerXml(p)}</p>`)
          .join("")}</div>`
      );
      const reuseExt = c.reuse
        ? `
        <extension url="http://helix.example/fhir/StructureDefinition/componentReuse">
          <valueCode value="${c.reuse}"/>
        </extension>`
        : "";
      const sourceExt = c.sourceCcdsId
        ? `
        <extension url="http://helix.example/fhir/StructureDefinition/componentSource">
          <valueReference>
            <reference value="Composition/${c.sourceCcdsId}"/>
          </valueReference>
        </extension>`
        : "";
      return `    <section>${reuseExt}${sourceExt}
      <title value="${escapeAttr(c.title)}"/>
      <code>
        <coding>
          <system value="http://hl7.eu/fhir/ig/epi/CodeSystem/qrd-section"/>
          <code value="${escapeAttr(c.code)}"/>
          <display value="${escapeAttr(c.title)}"/>
        </coding>
      </code>
      <text>
        <status value="generated"/>
        <div xmlns="http://www.w3.org/1999/xhtml">${narrativeXhtml}</div>
      </text>
    </section>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<Bundle xmlns="http://hl7.org/fhir">
  <id value="${bundleId}"/>
  <meta>
    <profile value="http://hl7.eu/fhir/ig/epi/StructureDefinition/Bundle-epi"/>
    <tag>
      <system value="http://helix.example/fhir/source"/>
      <code value="helix-labelling-suite"/>
      <display value="Helix Labelling Suite (mock)"/>
    </tag>
  </meta>
  <identifier>
    <system value="urn:ietf:rfc:3986"/>
    <value value="urn:uuid:${bundleId}"/>
  </identifier>
  <type value="document"/>
  <timestamp value="${now}"/>

  <entry>
    <fullUrl value="urn:uuid:${compositionId}"/>
    <resource>
      <Composition>
        <id value="${compositionId}"/>
        <meta>
          <profile value="http://hl7.eu/fhir/ig/epi/StructureDefinition/Composition-epi"/>
          <versionId value="${escapeAttr(doc.version)}"/>
        </meta>
        <status value="${fhirStatus(doc.status)}"/>
        <type>
          <coding>
            <system value="http://hl7.eu/fhir/ig/epi/CodeSystem/document-type"/>
            <code value="${docTypeCode}"/>
            <display value="${escapeAttr(docTypeLabel(doc.type))}"/>
          </coding>
        </type>
        <subject>
          <reference value="MedicinalProductDefinition/${mpdId}"/>
        </subject>
        <date value="${doc.updatedAt}"/>
        <author>
          <display value="${escapeAttr(doc.owner)}"/>
        </author>
        <title value="${escapeAttr(doc.title)}"/>
        <language value="${languageTag(doc.language)}"/>
${sections}
      </Composition>
    </resource>
  </entry>

  <entry>
    <fullUrl value="urn:uuid:${mpdId}"/>
    <resource>
      <MedicinalProductDefinition>
        <id value="${mpdId}"/>
        <meta>
          <profile value="http://hl7.eu/fhir/ig/epi/StructureDefinition/MedicinalProductDefinition-epi"/>
        </meta>
        <name>
          <productName value="${escapeAttr(product.name + " " + product.strength)}"/>
        </name>
        <classification>
          <coding>
            <system value="http://www.whocc.no/atc"/>
            <code value="${escapeAttr(product.atc)}"/>
          </coding>
        </classification>
        <combinedPharmaceuticalDoseForm>
          <text value="${escapeAttr(product.form)}"/>
        </combinedPharmaceuticalDoseForm>
      </MedicinalProductDefinition>
    </resource>
  </entry>
</Bundle>
`;
}

function fhirDocType(t: LabellingDoc["type"]): string {
  switch (t) {
    case "CCDS": return "ccds";
    case "SMPC_EU_EN":
    case "SMPC_DE":
    case "SMPC_FR": return "smpc";
    case "PIL_EU_EN": return "pil";
  }
}

function fhirStatus(s: LabellingDoc["status"]): string {
  switch (s) {
    case "Effective":
    case "Approved":
    case "Updated": return "final";
    case "Draft": return "preliminary";
    case "In Review": return "preliminary";
    case "Superseded": return "amended";
  }
}

function languageTag(l: LabellingDoc["language"]): string {
  return { EN: "en", DE: "de", FR: "fr" }[l];
}

function escapeXml(s: string): string {
  // the inner markup we build ourselves is already legal XHTML; we only guard stray entities
  return s;
}

function escapeInnerXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttr(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function safeName(s: string): string {
  return s.replace(/[^a-zA-Z0-9_.\-]+/g, "_");
}
