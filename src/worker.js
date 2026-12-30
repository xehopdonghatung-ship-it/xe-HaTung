import { api } from "./api.js";
import files from "../dist/assets.json" with { type: "json" };
const notFoundPage = "<!doctype html><html lang=\"vi\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"robots\" content=\"noindex,follow\"><title>Không tìm thấy trang | Hà Tùng Xe Hợp Đồng</title><link rel=\"icon\" href=\"/img/icon-192.png\"><style>body{margin:0;background:#f4f6f9;color:#10243c;font:16px/1.65 system-ui,sans-serif}main{max-width:620px;margin:12vh auto;padding:28px}h1{font-size:clamp(26px,6vw,42px);line-height:1.2}a{display:inline-block;margin:6px 8px 6px 0;padding:12px 18px;border:1px solid #10243c;border-radius:9px;color:#10243c;text-decoration:none;font-weight:650}a.primary{background:#10243c;color:#f5d57e}img{width:64px;height:64px}a:focus-visible{outline:3px solid #bc943c}</style></head><body><main><img src=\"/img/icon-192.png\" alt=\"Logo Hà Tùng\"><p>HÀ TÙNG XE HỢP ĐỒNG · 404</p><h1>Không tìm thấy trang</h1><p>Đường dẫn có thể đã thay đổi. Anh chị có thể tra cứu giá tham khảo hoặc gửi yêu cầu đặt xe tại trang chủ.</p><a class=\"primary\" href=\"/\">Về trang chủ / Đặt xe</a><a href=\"/bang-gia\">Tra cứu bảng giá</a><a href=\"/#hoi-dap\">Hỏi đáp</a><p><a href=\"tel:+84522037037\">Gọi 0522 037 037</a></p></main></body></html>";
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
    if (publicRead && ["/hoi-dap", "/hoi-dap/", "/hoi-dap.html"].includes(p)) {
      u.pathname = "/";
      u.hash = "hoi-dap";
      return Response.redirect(u.href, 301);
    }
    if (publicRead && p === "/favicon.ico") {
      u.pathname = "/img/icon-192.png";
      return Response.redirect(u.href, 301);
    }
    const legacyPages = {"/index.html":"/", "/bang-gia.html":"/bang-gia", "/dat-xe":"/", "/dat-xe/":"/", "/dat-xe.html":"/"};
    if (publicRead && Object.hasOwn(legacyPages, p)) {
      u.pathname = legacyPages[p];
      return Response.redirect(u.href, 308);
    }
    if (publicRead && p !== "/" && p.endsWith("/") && Object.hasOwn(files, p.slice(0, -1)))
      return Response.redirect(u.origin + p.slice(0, -1) + u.search, 308);
    const asset = Object.hasOwn(files, p) ? files[p] : null;
    if (!asset || !publicRead) {
      const headers = {"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"};
      if (!publicRead || /^(?:\/\.|\/api(?:\/|$))/.test(p))
        return new Response("Not found", {status: 404, headers});
      return new Response(request.method === "HEAD" ? null : notFoundPage, {
        status: 404,
        headers: {
          ...headers,
          "Content-Type": "text/html; charset=utf-8",
          "X-Robots-Tag": "noindex, follow",
          "X-Frame-Options": "DENY",
          "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
        },
      });
    }
    const [mime, data, etag] = asset;
    const analyticsPage=mime.startsWith("text/html")&&!p.startsWith("/quan-tri");
    // Google-documented GA/Ads endpoints, restricted to explicit hosts; no GTM container.
    const googleImg=analyticsPage?" https://www.googletagmanager.com https://www.google-analytics.com https://region1.google-analytics.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://stats.g.doubleclick.net https://www.google.com https://www.google.com.vn https://pagead2.googlesyndication.com":"";
    const googleScript=analyticsPage?" https://www.googleadservices.com https://www.google.com":"";
    const googleConnect=analyticsPage?" https://www.googletagmanager.com https://analytics.google.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://stats.g.doubleclick.net https://ad.doubleclick.net https://pagead2.googlesyndication.com https://www.google.com https://www.google.com.vn":"";
    const googleFrame=analyticsPage?"; frame-src https://www.googletagmanager.com":"";
    const headers = {
      "Content-Type": mime,
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
      "Content-Security-Policy":
        "default-src 'self'; img-src 'self' data:"+googleImg+"; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self' https://www.googletagmanager.com https://static.cloudflareinsights.com"+googleScript+"; connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://cloudflareinsights.com"+googleConnect+googleFrame,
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

