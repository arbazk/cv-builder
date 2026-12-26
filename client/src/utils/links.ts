// A web address people can press. Only http and https, so a CV cannot carry a script.
export function toLink(text: string) {
  const address = text.trim();
  if (/^https?:\/\/\S+$/i.test(address)) return address;
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(address) ? `https://${address}` : undefined;
}

export const looksLikeEmail = (text: string) => /^\S+@\S+\.\S+$/.test(text);
