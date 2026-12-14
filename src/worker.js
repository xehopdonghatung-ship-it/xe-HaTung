import { api } from "./api.js";
import files from "../dist/assets.json" with { type: "json" };
export default {
  async fetch(request, env) {
    const u = new URL(request.url),
      p = u.pathname;
    const publicRead = ["GET", "HEAD"].includes(request.method);
    if (publicRead && (u.hostname === "www.hatungxehopdong.com" ||
        u.hostname === "xe-hatung.xehopdonghatung.workers.dev" ||
        (u.hostname === "hatungxehopdong.com" && u.protocol === "http:"))) {
      u.protocol = "https:";
      u.hostname = "hatungxehopdong.com";
      return Response.redirect(u.href, 308);
    }
    if (p.startsWith("/api/")) return api(request, env);
    const legacyPages = {"/index.html":"/", "/bang-gia.html":"/bang-gia", "/dat-xe":"/", "/dat-xe/":"/", "/dat-xe.html":"/"};
    if (publicRead && Object.hasOwn(legacyPages, p)) {
      u.pathname = legacyPages[p];
      return Response.redirect(u.href, 308);
    }
    if (p !== "/" && p.endsWith("/") && Object.hasOwn(files, p.slice(0, -1)))
      return Response.redirect(u.origin + p.slice(0, -1), 308);
    const asset = Object.hasOwn(files, p) ? files[p] : null;
    if (!asset || !["GET", "HEAD"].includes(request.method))
      return new Response("Không tìm thấy trang.", { status: 404 });
    const [mime, data, etag] = asset;
    const headers = {
      "Content-Type": mime,
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
      "Content-Security-Policy":
        "default-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self' https://www.googletagmanager.com https://static.cloudflareinsights.com; connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://cloudflareinsights.com",
      "Cache-Control":
        /-[a-f0-9]{8}\.webp$/.test(p) ? "public,max-age=31536000,immutable" :
        p.startsWith("/img/") || p.endsWith(".woff2")
          ? "public,max-age=86400"
          : "no-cache",
      ETag: etag,
    };
    if (p.startsWith("/quan-tri") || p.startsWith("/admin.")) {
      headers["X-Robots-Tag"] = "noindex, nofollow";
      headers["Cache-Control"] = "private,no-store";
    }
    if (request.headers.get("If-None-Match") === etag)
      return new Response(null, { status: 304, headers });
    return new Response(
      request.method === "HEAD"
        ? null
        : Uint8Array.from(atob(data), (ch) => ch.charCodeAt(0)),
      { headers },
    );
  },
};

