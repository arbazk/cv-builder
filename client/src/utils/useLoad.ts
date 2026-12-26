import { useEffect, useState } from "react";
import { messageOf } from "../api/client";

// Loads something from the API when the page opens, and again when "key" changes.
export default function useLoad<T>(load: () => Promise<T>, key = "") {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setData(null);
    setError(null);
    load()
      .then((result) => active && setData(result))
      .catch((err) => active && setError(messageOf(err)));
    return () => {
      active = false;
    };
    // "load" is a new function on every render, so only "key" says when to load again.
  }, [key]);

  return { data, setData, error };
}
