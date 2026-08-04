/** Simple overlapping character chunker (token-approx via chars/4). */

export function chunkText(
  text: string,
  opts: { chunkSize?: number; overlap?: number } = {},
): Array<{ index: number; content: string; tokenCount: number }> {
  const chunkSize = opts.chunkSize ?? 800;
  const overlap = opts.overlap ?? 120;
  const normalized = text.replace(/\r\n/g, "\n").replace(/\t/g, " ").trim();
  if (!normalized) return [];

  const chunks: Array<{ index: number; content: string; tokenCount: number }> = [];
  let start = 0;
  let index = 0;

  while (start < normalized.length) {
    let end = Math.min(start + chunkSize, normalized.length);
    if (end < normalized.length) {
      const slice = normalized.slice(start, end);
      const breakAt = Math.max(
        slice.lastIndexOf("\n\n"),
        slice.lastIndexOf("\n"),
        slice.lastIndexOf(". "),
        slice.lastIndexOf(" "),
      );
      if (breakAt > chunkSize * 0.4) {
        end = start + breakAt + 1;
      }
    }
    const content = normalized.slice(start, end).trim();
    if (content) {
      chunks.push({
        index,
        content,
        tokenCount: Math.ceil(content.length / 4),
      });
      index += 1;
    }
    if (end >= normalized.length) break;
    start = Math.max(0, end - overlap);
  }

  return chunks;
}
