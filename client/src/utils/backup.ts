import { cvSchema, type Cv } from "shared";

const FORMAT = "cv-builder";

// A file with everything in the CV, to keep safe or to open in another account.
export const toBackup = (cv: Cv) => JSON.stringify({ format: FORMAT, version: 1, cv }, null, 2);

export function readBackup(text: string): Cv {
  try {
    const { format, cv } = JSON.parse(text);
    if (format === FORMAT) return cvSchema.parse(cv);
  } catch {
    // Answered below, like any other file that is not a backup.
  }
  throw new Error("This is not a CV Builder backup file");
}
