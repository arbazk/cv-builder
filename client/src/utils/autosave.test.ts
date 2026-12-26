import { afterEach, beforeEach, expect, test, vi } from "vitest";
import createAutosave from "./autosave";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test("saves once, after the typing stops", async () => {
  const save = vi.fn(async () => {});
  const autosave = createAutosave<string>(save, () => {});
  autosave.change("h");
  await vi.advanceTimersByTimeAsync(500);
  autosave.change("hi");
  await vi.advanceTimersByTimeAsync(500);
  expect(save).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(500);
  expect(save.mock.calls).toEqual([["hi"]]);
});

test("waits for a slow save, then sends only the newest version", async () => {
  const finish: (() => void)[] = [];
  const save = vi.fn((_value: string) => new Promise<void>((resolve) => finish.push(resolve)));
  const statuses: string[] = [];
  const autosave = createAutosave(save, (status) => statuses.push(status));

  autosave.change("one");
  await vi.advanceTimersByTimeAsync(800);
  autosave.change("two");
  autosave.change("three");
  await vi.advanceTimersByTimeAsync(800);
  expect(save.mock.calls).toEqual([["one"]]);

  finish[0]();
  await vi.advanceTimersByTimeAsync(0);
  expect(save.mock.calls).toEqual([["one"], ["three"]]);
  finish[1]();
  await vi.advanceTimersByTimeAsync(0);
  expect(statuses.at(-1)).toBe("saved");
});

test("keeps the text after a failed save, so it can be tried again", async () => {
  const save = vi.fn(async (_value: string) => {});
  save.mockRejectedValueOnce(new Error("offline"));
  const statuses: string[] = [];
  const autosave = createAutosave(save, (status) => statuses.push(status));

  autosave.change("text");
  await expect(autosave.flush()).rejects.toThrow("offline");
  expect(statuses.at(-1)).toBe("failed");
  await autosave.flush();
  expect(save).toHaveBeenLastCalledWith("text");
  expect(statuses.at(-1)).toBe("saved");
});
