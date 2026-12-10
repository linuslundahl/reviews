import { describe, expect, it } from "bun:test";
import {
  aggregateReviewScore,
  filterAndSortReviews,
  reviewScore,
} from "./reviews";
import type { Review } from "./types";

const makeReview = (overrides: Partial<Review> = {}): Review => ({
  artist: "Artist",
  title: "Album",
  type: "album",
  genre: "Rock",
  date: "2026-01-01",
  timestamp: 1767225600,
  image: null,
  sources: {
    pitchfork: { score: 8, url: "https://example.com", reviewer: "Reviewer" },
  },
  ...overrides,
});

describe("filterAndSortReviews", () => {
  it("uses the best available score for all sources", () => {
    const review = makeReview({
      sources: {
        pitchfork: {
          score: 6,
          url: "https://example.com",
          reviewer: "Reviewer",
        },
        theneedledrop: {
          score: 9,
          url: "https://example.com",
          reviewer: "Reviewer",
        },
      },
    });
    expect(reviewScore(review, "all")).toBe(9);
    expect(reviewScore(review, "pitchfork")).toBe(6);
    expect(aggregateReviewScore(review)).toBe(7.5);
    expect(aggregateReviewScore(makeReview())).toBeNull();
  });

  it("filters by source, type, score, and search", () => {
    const reviews = [
      makeReview(),
      makeReview({
        artist: "Other",
        type: "track",
        sources: {
          theneedledrop: {
            score: 9,
            url: "https://example.com",
            reviewer: "Reviewer",
          },
        },
      }),
      makeReview({
        artist: "Low",
        sources: {
          pitchfork: {
            score: 4,
            url: "https://example.com",
            reviewer: "Reviewer",
          },
        },
      }),
    ];
    const options = {
      source: "pitchfork" as const,
      type: "album" as const,
      minimumScore: 7,
      query: "artist",
      sort: "newest" as const,
    };
    expect(filterAndSortReviews(reviews, options)).toEqual([reviews[0]]);
  });

  it("sorts by date, score, and artist", () => {
    const older = makeReview({ artist: "Zulu", timestamp: 1 });
    const newer = makeReview({
      artist: "Alpha",
      timestamp: 2,
      sources: {
        pitchfork: {
          score: 9,
          url: "https://example.com",
          reviewer: "Reviewer",
        },
      },
    });
    const reviews = [older, newer];
    const options = {
      source: "all" as const,
      type: "all" as const,
      minimumScore: 0,
      query: "",
    };
    expect(
      filterAndSortReviews(reviews, { ...options, sort: "newest" }),
    ).toEqual([newer, older]);
    expect(
      filterAndSortReviews(reviews, { ...options, sort: "oldest" }),
    ).toEqual([older, newer]);
    expect(
      filterAndSortReviews(reviews, { ...options, sort: "score" }),
    ).toEqual([newer, older]);
    expect(
      filterAndSortReviews(reviews, { ...options, sort: "artist" }),
    ).toEqual([newer, older]);
  });
});
