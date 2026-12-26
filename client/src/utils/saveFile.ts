// Characters that Windows does not allow in a file name.
const NOT_ALLOWED = /[\\/:*?"<>|]/g;

export default function saveFile(name: string, content: Blob) {
  const url = URL.createObjectURL(content);
  const link = document.createElement("a");
  link.href = url;
  link.download = name.replace(NOT_ALLOWED, "");
  link.click();
  // The browser needs the address for a moment after the click.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
