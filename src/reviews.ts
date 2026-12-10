export type SourceName = "pitchfork" | "theneedledrop";

export interface ReviewSource {
  score: number | null;
  reviewer: string;
  url: string;
  info: string;
  bestNew: boolean;
}

export interface Review {
  artist: string;
  title: string;
  type: string;
  genre: string;
  image: string;
  timestamp: number;
  date: string;
  sources: Partial<Record<SourceName, ReviewSource>>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function safeUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function decodeSource(value: unknown): ReviewSource | null {
  if (!isRecord(value)) return null;
  const url = safeUrl(value.url);
  if (!url) return null;
  return {
    score:
      typeof value.score === "number" && Number.isFinite(value.score)
        ? value.score
        : null,
    reviewer: typeof value.reviewer === "string" ? value.reviewer : "",
    url,
    info: typeof value.info === "string" ? value.info : "",
    bestNew: value.bestNew === true,
  };
}

/** Validate upstream data before exposing it to the client. */
export function decodeReviews(value: unknown): Review[] | null {
  if (!Array.isArray(value)) return null;
  const reviews: Review[] = [];
  for (const item of value) {
    if (
      !isRecord(item) ||
      typeof item.artist !== "string" ||
      typeof item.title !== "string" ||
      !isRecord(item.sources)
    ) {
      return null;
    }
    const sources: Review["sources"] = {};
    const pitchfork = decodeSource(item.sources.pitchfork);
    const theneedledrop = decodeSource(item.sources.theneedledrop);
    if (pitchfork) sources.pitchfork = pitchfork;
    if (theneedledrop) sources.theneedledrop = theneedledrop;
    if (!Object.keys(sources).length) continue;
    reviews.push({
      artist: item.artist,
      title: item.title,
      type: typeof item.type === "string" ? item.type : "album",
      genre: typeof item.genre === "string" ? item.genre : "",
      image: safeUrl(item.image) ?? "",
      timestamp: typeof item.timestamp === "number" ? item.timestamp : 0,
      date: typeof item.date === "string" ? item.date : "",
      sources,
    });
  }
  return reviews;
}
