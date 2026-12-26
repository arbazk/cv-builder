import { expect, test } from "vitest";
import { PAGE_HEIGHT, pagesFor, placeOnPage } from "./paginate";

test("leaves alone what fits", () => {
  expect(placeOnPage(100, 200)).toBe(100);
  expect(placeOnPage(PAGE_HEIGHT + 300, PAGE_HEIGHT + 400)).toBe(PAGE_HEIGHT + 300);
});

test("moves what would be cut to the top of the next page", () => {
  expect(placeOnPage(PAGE_HEIGHT - 60, PAGE_HEIGHT + 10)).toBe(PAGE_HEIGHT + 40);
  expect(placeOnPage(PAGE_HEIGHT - 60, PAGE_HEIGHT - 20)).toBe(PAGE_HEIGHT + 40);
});

test("keeps the top margin on later pages", () => {
  expect(placeOnPage(PAGE_HEIGHT + 5, PAGE_HEIGHT + 50)).toBe(PAGE_HEIGHT + 40);
});

test("does not move something longer than a page", () => {
  expect(placeOnPage(500, 500 + PAGE_HEIGHT)).toBe(500);
});

test("counts pages", () => {
  expect([0, 900, PAGE_HEIGHT + 1].map(pagesFor)).toEqual([1, 1, 2]);
});
