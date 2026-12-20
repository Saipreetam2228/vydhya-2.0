// Makes sure a link always points to another website.
// "www.linkedin.com/in/me" (no https://) would otherwise be treated as a page
// inside this app and send the visitor back to the home page.
export function externalUrl(value) {
  const v = (value || "").trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  if (v.startsWith("//")) return `https:${v}`;
  return `https://${v.replace(/^\/+/, "")}`;
}
