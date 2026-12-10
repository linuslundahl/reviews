import { describe, expect, it } from "bun:test";
import { parseRoute, routeFor } from "./state";

describe("review routes", () => {
  it("parses all-source and source-specific pages", () => {
    expect(parseRoute("/page/2")).toEqual({ source: "all", page: 2 });
    expect(parseRoute("/pitchfork/page/3")).toEqual({
      source: "pitchfork",
      page: 3,
    });
    expect(parseRoute("/theneedledrop/page/1/")).toEqual({
      source: "theneedledrop",
      page: 1,
    });
    expect(parseRoute("/")).toEqual({ source: "all", page: 1 });
  });

  it("omits the page path for page one", () => {
    expect(routeFor("all", 1)).toBe("/");
    expect(routeFor("pitchfork", 1)).toBe("/pitchfork");
    expect(routeFor("theneedledrop", 0)).toBe("/theneedledrop");
  });

  it("includes the page path from page two onward", () => {
    expect(routeFor("all", 2)).toBe("/page/2");
    expect(routeFor("pitchfork", 2)).toBe("/pitchfork/page/2");
    expect(routeFor("theneedledrop", 3)).toBe("/theneedledrop/page/3");
  });
});
