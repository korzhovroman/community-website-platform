import sanitizeHtml from "sanitize-html";

const escapeHtml = (value: string) => value
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#039;");

const plainTextToHtml = (value: string) => value
  .trim()
  .split(/\n\s*\n/)
  .filter(Boolean)
  .map(paragraph => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`)
  .join("");

export function sanitizeNewsBody(value: string) {
  const source = /<\/?[a-z][\s\S]*>/i.test(value) ? value : plainTextToHtml(value);
  return sanitizeHtml(source, {
    allowedTags: ["p", "h2", "h3", "h4", "strong", "em", "ul", "ol", "li", "blockquote", "a", "br", "hr", "img"],
    allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "title", "loading", "decoding", "width", "height"] },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https"] },
    transformTags: {
      a: (_tagName, attribs) => ({ tagName: "a", attribs: { href: attribs.href ?? "", target: "_blank", rel: "noopener noreferrer" } }),
      img: (_tagName, attribs) => ({ tagName: "img", attribs: { src: attribs.src ?? "", alt: attribs.alt ?? "", ...(attribs.title ? { title: attribs.title } : {}), ...Object.fromEntries(["width", "height"].filter(key => /^[1-9][0-9]{0,4}$/.test(attribs[key] ?? "")).map(key => [key, attribs[key]])), loading: "lazy", decoding: "async" } }),
    },
  }).trim();
}
