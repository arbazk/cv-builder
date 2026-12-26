const MAX_MB = 20;
// Sharp in print at the largest size a design uses, and small enough to save with every change.
const MAX_SIDE = 900;

// Reads a picture of any usual size, such as one straight from a phone, and makes it small.
// Drawing it again also drops hidden data in the file, such as where it was taken.
export default async function readPhoto(file: File): Promise<string> {
  if (!file.type.startsWith("image/") || file.size > MAX_MB * 1024 * 1024) {
    throw new Error(`Choose a picture smaller than ${MAX_MB} MB`);
  }
  const picture = await createImageBitmap(file).catch(() => {
    throw new Error("This picture cannot be read. Try a JPEG or PNG.");
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const context = canvas.getContext("2d")!;
  // JPEG has no transparency, and would show it as black.
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  return canvas.toDataURL("image/jpeg", 0.88);
}
