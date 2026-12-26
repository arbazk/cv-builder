import { expect, test } from "vitest";
import { change, redo, startHistory, undo } from "./history";

test("undoes and redoes in order", () => {
  let history = change(change(startHistory("a"), "b"), "c");
  history = undo(history);
  expect(history.present).toBe("b");
  history = undo(undo(history));
  expect(history.present).toBe("a");
  history = redo(redo(redo(history)));
  expect(history.present).toBe("c");
});

test("typing in one box is one step, until there is a pause", () => {
  let history = change(startHistory(""), "h", "name", 0);
  history = change(history, "hi", "name", 500);
  history = change(history, "hi there", "name", 3000);
  expect(undo(history).present).toBe("hi");
  expect(undo(undo(history)).present).toBe("");
});

test("another box starts a new step", () => {
  let history = change(startHistory("start"), "one", "name", 0);
  history = change(history, "two", "email", 100);
  expect(undo(history).present).toBe("one");
});

test("a new change clears what could be redone", () => {
  const history = change(undo(change(startHistory("a"), "b")), "c");
  expect(redo(history).present).toBe("c");
});
