import { build } from "esbuild";
import {
  readFileSync as read,
  mkdirSync,
  readdirSync,
  writeFileSync as write,
} from "node:fs";
import { createHash } from "node:crypto";
import { home, prices, faq, header, nav } from "./src/ui.js";
import { contentPages } from "./src/pages.js";
import { fares, txt } from "./src/common.js";
const base =
  process.env.SITE_ORIGIN || "https://hatungxehopdong.com";
const hash = (b) => createHash("sha256").update(b).digest("hex").slice(0, 16);
const assets = {};
function add(path, body, mime) {
  const b = Buffer.from(body);
  assets[path] = [mime, b.toString("base64"), '"' + hash(b) + '"'];
}
mkdirSync("dist", { recursive: true });
const mimes = {
  css: "text/css; charset=utf-8",
  js: "application/javascript; charset=utf-8",
  webmanifest: "application/manifest+json",
  png: "image/png",
  webp: "image/webp",
  woff2: "font/woff2",
};
for (const p of readdirSync("public", { recursive: true })) {
  const type = mimes[p.split(".").at(-1)];
  if (type) add("/" + p, read("public/" + p), type);
}
const js = "application/javascript; charset=utf-8";
for (const n of ["client", "admin", "qr"]) {
  const r = await build({
    ...(n === "qr"
      ? {
          stdin: {
            contents: "import qr from 'qrcode';window.QRCode=qr",
            resolveDir: process.cwd(),
          },
        }
      : { entryPoints: ["src/" + n + ".js"] }),
    minify: true,
    write: false,
    bundle: true,
    platform: "browser",
    target: ["safari15", "chrome95"],
  });
  add("/" + n + ".js", r.outputFiles[0].contents, js);
}
const iconSheet = read("src/icons.svg", "utf8");
function page(path, body, title, desc, service = null) {
  const admin = path === "/quan-tri";
  const company = {
    "@type": "LocalBusiness",
    "@id": base + "/#hatung",
    name: "Hà Tùng Xe Hợp Đồng",
    telephone: "+84522037037",
    url: base + "/",
    sameAs: [
      "https://www.facebook.com/hatungxehopdong",
      "https://www.tiktok.com/@h.tng.xe.hp.ng",
      "https://maps.google.com/maps?cid=11857628368154326975",
    ],
    logo: base + "/img/icon-512.png",
    image: base + "/img/coast.webp",
    areaServed: [
      "Phan Rang",
      "Khánh Hòa",
      "Lâm Đồng",
      "Bình Thuận",
      "Vĩnh Hy",
      "Cam Ranh",
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: "62/1 Hải Thượng Lãn Ông, TDP 21",
      addressLocality: "Phường Phan Rang",
      addressRegion: "Khánh Hòa",
      addressCountry: "VN",
    },
    openingHours: "Mo-Su 00:00-23:59",
  };
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      company,
      {"@type": "WebSite", "@id": base + "/#website", url: base + "/", name: company.name, inLanguage: "vi"},
      {"@type": "WebPage", "@id": base + path + "#page", url: base + path, name: title, description: desc, inLanguage: "vi", isPartOf: {"@id": base + "/#website"}},
      ...(path !== "/" ? [{"@type":"BreadcrumbList", itemListElement:[{"@type":"ListItem",position:1,name:"Trang chủ",item:base+"/"},{"@type":"ListItem",position:2,name:title.split("|")[0].trim(),item:base+path}]}] : []),
      ...(["/", "/dich-vu", "/bang-gia"].includes(path) ? [{"@type":"Service",name:"Đưa đón sân bay Cam Ranh và xe du lịch Phan Rang",provider:{"@id":company["@id"]},url:base+"/dich-vu",description:"Xe riêng 5 và 7 chỗ. Giá tham khảo, xác nhận theo hành trình trước chuyến đi."}] : []),
      ...(service ? [{"@type":"Service","@id":base+path+"#service",name:service.name,serviceType:"Xe riêng đưa đón sân bay",url:base+path,provider:{"@id":company["@id"]},areaServed:[service.from,service.to],description:desc,mainEntityOfPage:{"@id":base+path+"#page"}}] : []),
      ...(path === "/"
        ? [
            {
              "@type": "FAQPage",
              mainEntity: faq.map(([name, text]) => ({
                "@type": "Question",
                name,
                acceptedAnswer: { "@type": "Answer", text },
              })),
            },
          ]
        : []),
    ],
  };
  const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8">${path === "/" && base === "https://hatungxehopdong.com" ? '<meta name="google-site-verification" content="evQSJAfyQut-ISKfhHvzO_ZrZwEpHCSkIwPcDGJm1_A">' : ""}<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${txt(title)}</title><meta name="description" content="${txt(desc)}"><meta name="theme-color" content="#042344"><link rel="icon" href="/img/icon-192.png"><link rel="apple-touch-icon" href="/img/icon-192.png"><link rel="stylesheet" href="/app.css"><link rel="preload" href="/latin.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/vi.woff2" as="font" type="font/woff2" crossorigin>${admin ? '<meta name="robots" content="noindex,nofollow">' : `<link rel="canonical" href="${base + path}"><link rel="manifest" href="/manifest.webmanifest"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="robots" content="index,follow,max-image-preview:large"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${txt(title)}"><meta name="twitter:description" content="${txt(desc)}"><meta name="twitter:image" content="${base}/img/coast.webp"><meta property="og:site_name" content="Hà Tùng Xe Hợp Đồng"><meta property="og:image:alt" content="Hà Tùng xe sân bay và du lịch Phan Rang"><meta property="og:locale" content="vi_VN"><meta property="og:type" content="website"><meta property="og:title" content="${txt(title)}"><meta property="og:description" content="${txt(desc)}"><meta property="og:image" content="${base}/img/coast.webp"><meta property="og:url" content="${base + path}"><script type="application/ld+json">${JSON.stringify(structured)}</script>`}
${admin ? "" : '<script async src="https://www.googletagmanager.com/gtag/js?id=G-D088MCH80Y"></script><script defer src="/analytics.js"></script>'}${admin ? '<script defer src="/qr.js"></script>' : ""}<script defer src="/${admin ? "admin" : "client"}.js"></script></head><body class="${admin ? "admin" : "guest"}">${iconSheet}<a class="skip-link" href="#main-content">Đến nội dung chính</a>${header}<main id="main-content">${body}</main>${admin ? "" : nav}<dialog></dialog><div role="status" id="snack"></div></body></html>`;
  add(path, html, "text/html; charset=utf-8");
}
page(
  "/",
  home,
  "Xe sân bay Cam Ranh – Phan Rang & xe du lịch | Hà Tùng",
  `Đặt xe riêng 5 hoặc 7 chỗ từ sân bay Cam Ranh đi Phan Rang, Ninh Chữ, Vĩnh Hy. Tra ${fares.length} tuyến xe du lịch Hà Tùng. Gọi 0522 037 037.`,
);
page(
  "/bang-gia",
  prices,
  `Bảng giá ${fares.length} tuyến xe 5 và 7 chỗ | Hà Tùng Phan Rang`,
  "Tìm giá xe riêng từ Phan Rang, Vĩnh Hy, Ninh Chữ, Nha Trang và sân bay Cam Ranh. Chọn tuyến và đặt xe Hà Tùng trực tuyến.",
);
for (const p of contentPages) page(p.path, p.body, p.title, p.desc, p.service);
page(
  "/quan-tri",
  '<p class="wrap">Đang mở trang điều hành…</p>',
  "Điều hành Hà Tùng",
  "Quản trị chuyến xe",
);
add(
  "/robots.txt",
  "User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /quan-tri\nSitemap: " +
    base +
    "/sitemap.xml\n",
  "text/plain; charset=utf-8",
);
add(
  "/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    ["/", "/bang-gia", ...contentPages.map(p=>p.path)]
      .map((p) => "<url><loc>" + base + p + "</loc></url>")
      .join("") +
    "</urlset>",
  "application/xml",
);
const list = Object.keys(assets).filter(
  (p) => !["/quan-tri", "/admin.js", "/robots.txt", "/sitemap.xml"].includes(p),
);
add(
  "/sw.js",
  read("src/sw.js", "utf8")
    .replace("__LIST__", JSON.stringify(list))
    .replace("__VERSION__", hash(JSON.stringify(assets))),
  js,
);
write("dist/assets.json", JSON.stringify(assets));
await build({
  entryPoints: ["src/worker.js"],
  outfile: "dist/worker.mjs",
  bundle: true,
  format: "esm",
  minify: true,
  platform: "browser",
  target: "es2022",
});
