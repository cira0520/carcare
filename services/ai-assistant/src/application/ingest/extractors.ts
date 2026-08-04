import { parse } from "csv-parse/sync";
import type { TextExtractor } from "../../domain/ports/index.js";

function extOf(fileName: string): string {
  const i = fileName.lastIndexOf(".");
  return i >= 0 ? fileName.slice(i + 1).toLowerCase() : "";
}

export const txtExtractor: TextExtractor = {
  supports(mimeOrExt) {
    const v = mimeOrExt.toLowerCase();
    return v === "txt" || v === "text/plain" || v.endsWith("/txt");
  },
  async extract(buffer) {
    return buffer.toString("utf8");
  },
};

export const markdownExtractor: TextExtractor = {
  supports(mimeOrExt) {
    const v = mimeOrExt.toLowerCase();
    return (
      v === "md" ||
      v === "markdown" ||
      v === "text/markdown" ||
      v === "text/x-markdown"
    );
  },
  async extract(buffer) {
    return buffer.toString("utf8");
  },
};

export const jsonExtractor: TextExtractor = {
  supports(mimeOrExt) {
    const v = mimeOrExt.toLowerCase();
    return v === "json" || v === "application/json";
  },
  async extract(buffer) {
    const raw = buffer.toString("utf8");
    try {
      const data = JSON.parse(raw) as unknown;
      return JSON.stringify(data, null, 2);
    } catch {
      return raw;
    }
  },
};

export const csvExtractor: TextExtractor = {
  supports(mimeOrExt) {
    const v = mimeOrExt.toLowerCase();
    return v === "csv" || v === "text/csv" || v === "application/csv";
  },
  async extract(buffer) {
    const raw = buffer.toString("utf8");
    const records = parse(raw, {
      columns: true,
      skip_empty_lines: true,
      relax_column_count: true,
    }) as Record<string, string>[];
    if (!records.length) return raw;
    return records
      .map((row, i) => {
        const body = Object.entries(row)
          .map(([k, v]) => `${k}: ${v}`)
          .join(" | ");
        return `Row ${i + 1}: ${body}`;
      })
      .join("\n");
  },
};

export const pdfExtractor: TextExtractor = {
  supports(mimeOrExt) {
    const v = mimeOrExt.toLowerCase();
    return v === "pdf" || v === "application/pdf";
  },
  async extract(buffer) {
    // pdf-parse is CJS; dynamic import keeps ESM happy
    const mod = await import("pdf-parse");
    const pdfParse = (mod as { default?: (b: Buffer) => Promise<{ text: string }> })
      .default;
    if (!pdfParse) {
      // some builds export function directly
      const fn = mod as unknown as (b: Buffer) => Promise<{ text: string }>;
      const data = await fn(buffer);
      return data.text || "";
    }
    const data = await pdfParse(buffer);
    return data.text || "";
  },
};

export const defaultExtractors: TextExtractor[] = [
  pdfExtractor,
  markdownExtractor,
  jsonExtractor,
  txtExtractor,
  csvExtractor,
];

export function resolveExtractor(
  extractors: TextExtractor[],
  fileName: string,
  mimeType?: string,
): TextExtractor {
  const ext = extOf(fileName);
  const hit =
    extractors.find((e) => (mimeType ? e.supports(mimeType) : false)) ||
    extractors.find((e) => e.supports(ext));
  if (!hit) {
    throw new Error(`No extractor for file "${fileName}" (${mimeType || ext || "unknown"})`);
  }
  return hit;
}

export function sourceTypeFromFile(
  fileName: string,
  mimeType?: string,
): "PDF" | "MARKDOWN" | "TXT" | "CSV" | "JSON" {
  const ext = extOf(fileName);
  const v = (mimeType || ext).toLowerCase();
  if (v.includes("pdf") || ext === "pdf") return "PDF";
  if (v.includes("markdown") || ext === "md" || ext === "markdown") return "MARKDOWN";
  if (v.includes("csv") || ext === "csv") return "CSV";
  if (v.includes("json") || ext === "json") return "JSON";
  return "TXT";
}
