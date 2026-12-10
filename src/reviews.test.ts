import { describe, expect, it } from "bun:test";
import { decodeReviews } from "./reviews";

const validReview = {
  artist: "Artist",
  title: "Album",
  type: "album",
  genre: "Rock",
  image: "https://example.com/image.jpg",
  timestamp: 123,
  date: "2026-12-08",
  sources: {
    pitchfork: {
      score: 8.2,
      reviewer: "Reviewer",
      url: "https://pitchfork.com/reviews/albums/example/",
      info: "Review summary",
      bestNew: true,
    },
  },
};

describe("decodeReviews", () => {
  it("accepts valid reviews and preserves both sources", () => {
    const input = [
      {
        ...validReview,
        sources: {
          ...validReview.sources,
          theneedledrop: {
            score: 8,
            reviewer: "Anthony Fantano",
            url: "https://www.youtube.com/watch?v=example",
            info: "",
            bestNew: false,
          },
        },
      },
    ];
    const reviews = decodeReviews(input);
    expect(reviews?.[0]?.sources.pitchfork?.score).toBe(8.2);
    expect(reviews?.[0]?.sources.theneedledrop?.score).toBe(8);
  });

  it("accepts unscored tracks", () => {
    const input = [structuredClone(validReview)];
    input[0]!.sources.pitchfork.score = null;
    expect(decodeReviews(input)?.[0]?.sources.pitchfork?.score).toBeNull();
  });

  it("rejects malformed payloads and unsafe links", () => {
    expect(decodeReviews({})).toBeNull();
    expect(decodeReviews([{ title: "Missing fields" }])).toBeNull();
    const unsafe = structuredClone(validReview);
    unsafe.sources.pitchfork.url = "javascript:alert(1)";
    expect(decodeReviews([unsafe])).toEqual([]);
  });
});
