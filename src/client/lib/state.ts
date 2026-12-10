import type { ReviewType, SortOrder, SourceFilter } from "./reviews";

export const PAGE_SIZE = 24;
export const STORAGE_KEY = "reviews:preferences:v1";

export type ViewMode = "tiles" | "list";
export type ThemeMode = "system" | "light" | "dark";

export interface ReviewPreferences {
  source: SourceFilter;
  type: ReviewType;
  minimumScore: number;
  sort: SortOrder;
  query: string;
  view: ViewMode;
  showArtwork: boolean;
  theme: ThemeMode;
}

export const defaultPreferences: ReviewPreferences = {
  source: "all",
  type: "all",
  minimumScore: 0,
  sort: "newest",
  query: "",
  view: "tiles",
  showArtwork: true,
  theme: "system",
};

const sources: SourceFilter[] = ["all", "pitchfork", "theneedledrop"];
const types: ReviewType[] = ["all", "album", "track"];
const sorts: SortOrder[] = ["newest", "oldest", "score", "artist"];

function includes<T extends string>(values: T[], value: unknown): value is T {
  return typeof value === "string" && values.includes(value as T);
}

export function parseRoute(
  pathname: string,
): Pick<ReviewPreferences, "source"> & { page: number } {
  const match = /^\/(?:(pitchfork|theneedledrop)\/)?(?:page\/(\d+)\/?)?$/.exec(
    pathname,
  );
  if (!match) return { source: "all", page: 1 };
  return {
    source: (match[1] as SourceFilter | undefined) ?? "all",
    page: Math.max(1, Number(match[2] ?? 1)),
  };
}

export function routeFor(source: SourceFilter, page: number): string {
  const sourcePath = source === "all" ? "" : `/${source}`;
  return page <= 1 ? sourcePath || "/" : `${sourcePath}/page/${page}`;
}

export function loadPreferences(): ReviewPreferences {
  if (typeof localStorage === "undefined") return { ...defaultPreferences };
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "{}",
    ) as Record<string, unknown>;
    return {
      source: includes(sources, saved.source) ? saved.source : "all",
      type: includes(types, saved.type) ? saved.type : "all",
      minimumScore:
        typeof saved.minimumScore === "number" &&
        [0, 5, 6, 7, 8, 9].includes(saved.minimumScore)
          ? saved.minimumScore
          : 0,
      sort: includes(sorts, saved.sort) ? saved.sort : "newest",
      query: typeof saved.query === "string" ? saved.query : "",
      view: saved.view === "list" ? "list" : "tiles",
      showArtwork:
        typeof saved.showArtwork === "boolean" ? saved.showArtwork : true,
      theme:
        saved.theme === "light" ||
        saved.theme === "dark" ||
        saved.theme === "system"
          ? saved.theme
          : "system",
    };
  } catch {
    return { ...defaultPreferences };
  }
}

export function savePreferences(preferences: ReviewPreferences): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // The app remains usable when storage is unavailable.
  }
}
