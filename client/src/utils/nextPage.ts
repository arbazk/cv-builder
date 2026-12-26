// Where to go after logging in. Only pages of this site, so a link cannot send people elsewhere.
export default function nextPage(search: string) {
  const next = new URLSearchParams(search).get("next") || "";
  return /^\/(?![/\\])[^\s\\]*$/.test(next) ? next : "/dashboard";
}
