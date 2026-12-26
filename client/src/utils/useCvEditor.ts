import { useEffect, useMemo, useRef, useState } from "react";
import { cvSchema, type Cv, type SavedCv } from "shared";
import { saveCv } from "../api/client";
import createAutosave, { type SaveStatus } from "./autosave";
import * as history from "./history";

export type ChangeCv = (values: Partial<Cv>, field?: string) => void;

// The CV being edited: what is on screen, its undo steps, and saving in the background.
export default function useCvEditor(saved: SavedCv) {
  const [steps, setSteps] = useState(() => history.startHistory<Cv>(cvSchema.parse(saved)));
  const [status, setStatus] = useState<SaveStatus>("saved");
  const autosave = useMemo(
    () =>
      createAutosave<Cv>(
        (cv) => saveCv(saved.id, { ...cv, name: cv.name.trim() || "My CV" }),
        setStatus
      ),
    [saved.id]
  );

  // Every new version is saved, whether it came from typing, undo or redo.
  const cv = steps.present;
  const lastSeen = useRef(cv);
  useEffect(() => {
    if (lastSeen.current === cv) return;
    lastSeen.current = cv;
    autosave.change(cv);
  }, [cv, autosave]);

  // Leaving the page inside the app saves at once. Closing the tab asks first.
  useEffect(() => () => void autosave.flush().catch(() => {}), [autosave]);
  useEffect(() => {
    if (status === "saved") return;
    const ask = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [status]);

  // "field" names the box being typed in, so its letters become one undo step.
  const change: ChangeCv = (values, field) =>
    setSteps((current) => history.change(current, { ...current.present, ...values }, field));
  const undo = () => setSteps(history.undo);
  const redo = () => setSteps(history.redo);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      const key = event.key.toLowerCase();
      const isRedo = key === "y" || (key === "z" && event.shiftKey);
      if (!isRedo && key !== "z") return;
      event.preventDefault();
      if (isRedo) redo();
      else undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return {
    cv,
    change,
    undo,
    redo,
    canUndo: steps.past.length > 0,
    canRedo: steps.future.length > 0,
    status,
    saveNow: autosave.flush,
  };
}
