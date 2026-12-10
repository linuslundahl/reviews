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

export const sourceLabels: Record<SourceName, string> = {
  pitchfork: "Pitchfork",
  theneedledrop: "The Needle Drop",
};

export function formatDate(date: string): string {
  const parsed = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}
