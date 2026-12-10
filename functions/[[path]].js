const SUPPORTED_LANGS = new Set(["fr", "es"]);

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const parts = url.pathname.split("/").filter(Boolean);

  if (parts.length > 0 && SUPPORTED_LANGS.has(parts[0])) {
    const rest = parts.slice(1).join("/");
    const targetUrl = new URL(url.toString());
    targetUrl.pathname = rest ? `/${rest}` : "/";
    return context.env.ASSETS.fetch(new Request(targetUrl.toString(), context.request));
  }

  return context.next();
}
