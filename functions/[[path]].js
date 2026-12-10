const SUPPORTED_LANGS = new Set(["fr", "es"]);

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const parts = url.pathname.split("/").filter(Boolean);

  if (parts.length > 0 && SUPPORTED_LANGS.has(parts[0])) {
    const restParts = parts.slice(1);
    let targetPath = restParts.length > 0 ? `/${restParts.join("/")}` : "/";

    // Preserve trailing slash when the original path ended with "/"
    if (targetPath !== "/" && url.pathname.endsWith("/") && !targetPath.endsWith("/")) {
      targetPath += "/";
    }

    const targetUrl = new URL(url.toString());
    targetUrl.pathname = targetPath;

    const res = await context.env.ASSETS.fetch(
      new Request(targetUrl.toString(), context.request)
    );

    // If ASSETS returns a redirect whose Location drops the locale prefix, re-prefix it
    if (res.status >= 300 && res.status < 400 && res.headers.get("Location")) {
      const loc = new URL(res.headers.get("Location"), url.origin);
      if (loc.origin === url.origin && !loc.pathname.startsWith(`/${parts[0]}/`)) {
        loc.pathname = `/${parts[0]}${loc.pathname.startsWith("/") ? "" : "/"}${loc.pathname}`;
        const headers = new Headers(res.headers);
        headers.set("Location", loc.pathname + loc.search);
        return new Response(null, { status: res.status, headers });
      }
    }

    return res;
  }

  return context.next();
}
