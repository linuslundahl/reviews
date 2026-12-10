import type { Review, SourceName } from "./types";

export type SourceFilter = "all" | SourceName;
export type ReviewType = "all" | "album" | "track";
export type SortOrder = "newest" | "oldest" | "score" | "artist";

export function reviewScore(
  review: Review,
  source: SourceFilter,
): number | null {
  if (source !== "all") return review.sources[source]?.score ?? null;
  const scores = Object.values(review.sources)
    .map((item) => item?.score)
    .filter((score): score is number => typeof score === "number");
  return scores.length ? Math.max(...scores) : null;
}

export function aggregateReviewScore(review: Review): number | null {
  const scores = Object.values(review.sources)
    .map((source) => source?.score)
    .filter((score): score is number => typeof score === "number");
  if (scores.length < 2) return null;
  return scores.reduce((total, score) => total + score, 0) / scores.length;
}

export function filterAndSortReviews(
  reviews: Review[],
  options: {
    source: SourceFilter;
    type: ReviewType;
    minimumScore: number;
    query: string;
    sort: SortOrder;
  },
): Review[] {
  const search = options.query.trim().toLocaleLowerCase();
  return [...reviews]
    .filter((review) => {
      if (options.source !== "all" && !review.sources[options.source])
        return false;
      if (options.type !== "all" && review.type !== options.type) return false;
      const score = reviewScore(review, options.source);
      if (score === null || score < options.minimumScore) return false;
      if (!search) return true;
      return `${review.artist} ${review.title} ${review.genre}`
        .toLocaleLowerCase()
        .includes(search);
    })
    .sort((a, b) => {
      if (options.sort === "artist") {
        return (a.artist || "Various artists").localeCompare(
          b.artist || "Various artists",
        );
      }
      if (options.sort === "score") {
        return (
          (reviewScore(b, options.source) ?? -1) -
          (reviewScore(a, options.source) ?? -1)
        );
      }
      return options.sort === "oldest"
        ? a.timestamp - b.timestamp
        : b.timestamp - a.timestamp;
    });
}
