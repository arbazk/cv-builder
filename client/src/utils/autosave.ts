export type SaveStatus = "saved" | "unsaved" | "saving" | "failed";

// Saves a little after the last change. Only one save runs at a time, so an older
// version can never arrive last and overwrite a newer one.
export default function createAutosave<T>(
  save: (value: T) => Promise<unknown>,
  onStatus: (status: SaveStatus) => void,
  delay = 800
) {
  let waiting: { value: T } | null = null;
  let running: Promise<void> | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function run() {
    while (waiting) {
      const current = waiting;
      waiting = null;
      onStatus("saving");
      try {
        await save(current.value);
      } catch (error) {
        // Keep it for the next try, unless something newer is waiting already.
        waiting ??= current;
        onStatus("failed");
        throw error;
      }
    }
    onStatus("saved");
  }

  // Saves now. Resolves once everything is saved.
  function flush() {
    clearTimeout(timer);
    running ??= run().finally(() => {
      running = null;
    });
    return running;
  }

  function change(value: T) {
    waiting = { value };
    onStatus("unsaved");
    clearTimeout(timer);
    // A failure shows in the status, so there is nothing more to do with it here.
    timer = setTimeout(() => flush().catch(() => {}), delay);
  }

  return { change, flush };
}
