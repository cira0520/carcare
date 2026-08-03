import { describe, expect, it } from "vitest";
import { chunkText } from "../../src/application/ingest/chunking.js";
import { sourceTypeFromFile, csvExtractor, markdownExtractor } from "../../src/application/ingest/extractors.js";
import { createStubLlm } from "../../src/infrastructure/ollama/client.js";
import { createJwtAuth } from "../../src/infrastructure/auth/jwt.js";

describe("chunkText", () => {
  it("splits long text with overlap", () => {
    const text = "A".repeat(2000);
    const chunks = chunkText(text, { chunkSize: 500, overlap: 50 });
    expect(chunks.length).toBeGreaterThan(3);
    expect(chunks[0]?.index).toBe(0);
    expect(chunks.every((c) => c.content.length > 0)).toBe(true);
  });

  it("returns empty for blank input", () => {
    expect(chunkText("   ")).toEqual([]);
  });
});

describe("extractors", () => {
  it("detects source types", () => {
    expect(sourceTypeFromFile("a.pdf")).toBe("PDF");
    expect(sourceTypeFromFile("a.md")).toBe("MARKDOWN");
    expect(sourceTypeFromFile("a.csv")).toBe("CSV");
    expect(sourceTypeFromFile("a.txt")).toBe("TXT");
  });

  it("parses csv into readable rows", async () => {
    const buf = Buffer.from("code,title\nP0299,Underboost\n");
    const text = await csvExtractor.extract(buf, "x.csv");
    expect(text).toContain("P0299");
    expect(text).toContain("Underboost");
  });

  it("reads markdown as utf8", async () => {
    const text = await markdownExtractor.extract(Buffer.from("# Hi\n\nBody"), "x.md");
    expect(text).toContain("# Hi");
  });
});

describe("stub llm", () => {
  it("embeds with fixed dimensions", async () => {
    const llm = createStubLlm({ embeddingDim: 768 });
    const res = await llm.embed(["turbo underboost", "oil change"]);
    expect(res.dimensions).toBe(768);
    expect(res.vectors).toHaveLength(2);
    expect(res.vectors[0]).toHaveLength(768);
  });
});

describe("jwt auth", () => {
  it("signs and verifies tokens", async () => {
    const auth = createJwtAuth({
      secret: "test-secret-key-32chars-minimum!",
      issuer: "carcare-digital",
      audience: "carcare-ai",
    });
    const token = await auth.sign({ sub: "user-1", plan: "premium" });
    const payload = await auth.verify(token);
    expect(payload.sub).toBe("user-1");
    expect(payload.plan).toBe("premium");
  });
});
