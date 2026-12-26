import { expect, test } from "vitest";
import nextPage from "../utils/nextPage";
import formatPrice from "./formatPrice";
import pages from "./pages";
import render from "./render";

test("every public page has its own address, title and description of a useful length", () => {
  for (const field of ["path", "title", "description"] as const) {
    expect(new Set(pages.map((page) => page[field])).size).toBe(pages.length);
  }
  for (const { path, title, description } of pages) {
    expect(title.length, path).toBeLessThanOrEqual(70);
    expect(description.length, path).toBeGreaterThanOrEqual(70);
    expect(description.length, path).toBeLessThanOrEqual(170);
  }
});

test("every public page is written in full, with one main heading", () => {
  const written = render();
  expect(written).toHaveLength(pages.length);
  for (const { path, head, body } of written) {
    expect(body.match(/<h1/g), path).toHaveLength(1);
    expect(head, path).toContain(`<link rel="canonical" href="__SITE_URL__${path}" />`);
  }
});

test("prices follow the currency's own decimals", () => {
  expect(formatPrice({ amount: 900, currency: "USD" })).toBe("$9");
  expect(formatPrice({ amount: 950, currency: "USD" })).toBe("$9.50");
  expect(formatPrice({ amount: 900, currency: "JPY" })).toBe("¥900");
});

test("after logging in, people can only be sent to a page of this site", () => {
  expect(nextPage("?next=/pricing")).toBe("/pricing");
  expect(nextPage("?next=%2Fedit%2Fabc")).toBe("/edit/abc");
  for (const bad of ["", "?next=https://evil.example", "?next=//evil.example", "?next=/\\evil.example", "?next=/%09/evil.example"]) {
    expect(nextPage(bad)).toBe("/dashboard");
  }
});
