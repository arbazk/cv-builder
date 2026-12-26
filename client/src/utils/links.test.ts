import { expect, test } from "vitest";
import { toLink } from "./links";

test("accepts web addresses with or without https", () => {
  expect(toLink("https://example.com/maya")).toBe("https://example.com/maya");
  expect(toLink("github.com/maya")).toBe("https://github.com/maya");
});

test("refuses everything else", () => {
  for (const text of ["", "my site", "javascript:alert(1)", "data:text/html,hi"]) {
    expect(toLink(text)).toBeUndefined();
  }
});
