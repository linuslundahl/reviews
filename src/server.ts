import { existsSync } from "node:fs";
import { resolve } from "node:path";
import express from "express";
import { decodeReviews, type Review } from "./reviews.js";

const PORT = Number(process.env.PORT ?? 8478);
const UPSTREAM_URL =
  process.env.UPSTREAM_URL ?? "https://api.unwi.se/music/reviews";
const CACHE_TTL_MS = 30 * 60 * 1000;
const PUBLIC_DIR =
  ["public", "dist"]
    .map((dir) => resolve(process.cwd(), dir))
    .find(existsSync) ?? resolve(process.cwd(), "public");

let cache: { reviews: Review[]; fetchedAt: number } | null = null;
let pending: Promise<Review[]> | null = null;

async function getReviews(): Promise<Review[]> {
  if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS)
    return cache.reviews;
  pending ??= (async () => {
    const response = await fetch(UPSTREAM_URL, {
      headers: { "user-agent": "reviews-app/0.1 (+https://unwi.se)" },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok)
      throw new Error(`Upstream responded with ${response.status}`);
    const reviews = decodeReviews(await response.json());
    if (!reviews) throw new Error("Upstream returned invalid review data");
    cache = { reviews, fetchedAt: Date.now() };
    return reviews;
  })();
  try {
    return await pending;
  } finally {
    pending = null;
  }
}

const app = express();
app.disable("x-powered-by");

app.get("/api/reviews", async (_req, res) => {
  try {
    const reviews = await getReviews();
    res.set("cache-control", "public, max-age=300").json(reviews);
  } catch (error) {
    if (cache) {
      res.set("x-stale-cache", "true").json(cache.reviews);
      return;
    }
    console.error("Unable to fetch reviews:", error);
    res.status(502).json({ error: "Failed to fetch reviews" });
  }
});

app.use(
  express.static(PUBLIC_DIR, {
    index: "index.html",
    setHeaders(res, filePath) {
      if (/[\\/]assets[\\/].+-[A-Za-z0-9_-]{8,}\.[^\\/]+$/.test(filePath)) {
        res.setHeader("cache-control", "public, max-age=31536000, immutable");
      } else {
        res.setHeader("cache-control", "no-cache");
      }
    },
  }),
);

app.use((_req, res) => {
  res.setHeader("cache-control", "no-cache");
  res.sendFile(resolve(PUBLIC_DIR, "index.html"), (error) => {
    if (error && !res.headersSent) {
      res
        .status(404)
        .json({ error: "UI is not built yet. Run `bun run build` first." });
    }
  });
});

const server = app.listen(PORT, () => {
  console.log(`Reviews server listening on http://localhost:${PORT}`);
});

server.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${PORT} is already in use; will retry on the next restart.`,
    );
  } else {
    console.error("Server error:", error);
  }
});
