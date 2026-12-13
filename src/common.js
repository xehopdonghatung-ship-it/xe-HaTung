import fares from "../fares.json" with { type: "json" };
export { fares };
export const airport = "Sân bay Cam Ranh",
  city = "Phan Rang";
export const statusName = {
  new: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  running: "Đang đi",
  done: "Hoàn tất",
  canceled: "Đã hủy",
};
export const money = (n) =>
  n == null ? "Liên hệ để được tư vấn giá" : Number(n).toLocaleString("vi-VN") + "đ";
export const quoteMoney = (n) => n == null ? money(n) : "≈ " + money(n);
export const isoVN = (ms = Date.now()) =>
  new Date(ms + 25200000).toISOString().slice(0, 16);
export const vi = (d) => d.split("-").reverse().join("/");
export const txt = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
export const norm = (s) =>
  String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export const alias = (s) =>
  norm(
    s +
      " " +
      ({
        [airport]: "CXR sân bay khánh hòa sbcr",
        "Sài Gòn": "tphcm hồ chí minh hcm",
        "Phan Rang": "ninh thuận tháp chàm",
        "Đà Lạt": "lâm đồng",
        "Phan Thiết": "bình thuận",
        "Mũi Né": "bình thuận",
        "Nha Trang": "khánh hòa",
        "Liên Khương/Đức Trọng": "DLI sân bay lâm đồng",
      }[s] || ""),
  );
export function search(q, items) {
  let t = norm(q).split(" ");
  return items
    .filter((x) => {
      const a = Array.isArray(x) ? alias(x[0]) + " " + alias(x[1]) : alias(x);
      return t.every((w) => a.includes(w));
    })
    .sort(
      (a, b) =>
        Number(norm(Array.isArray(b) ? b[0] : b).startsWith(t[0])) -
        Number(norm(Array.isArray(a) ? a[0] : a).startsWith(t[0])),
    );
}
export const maps = (a, b) =>
  "https://www.google.com/maps/dir/?" +
  new URLSearchParams({
    api: "1",
    origin: a.split("/")[0] + ", Việt Nam",
    destination: b.split("/")[0] + ", Việt Nam",
    travelmode: "driving",
  });
export const phone = (x) =>
  String(x || "")
    .replace(/[ .()\-]/g, "")
    .replace(/^\+84/, "0");
export const idOK = (s) =>
  typeof s === "string" &&
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
    s,
  );
export const banks = {
  970436: "Vietcombank",
  970415: "VietinBank",
  970405: "Agribank",
  970418: "BIDV",
  970422: "MB Bank",
  970407: "Techcombank",
  970416: "ACB",
  970432: "VPBank",
  970403: "Sacombank",
  970423: "TPBank",
  970441: "VIB",
  970443: "SHB",
  970437: "HDBank",
  970426: "MSB",
  970448: "OCB",
  970431: "Eximbank",
  970428: "Nam A Bank",
  970454: "VietCapital Bank / BVBank",
  970449: "LPBank",
  970440: "SeABank",
};
export function payload(bank, cost, id) {
  if (
    !/^\d{6}$/.test(bank.bin) ||
    !/^\d{4,25}$/.test(bank.account) ||
    !Number.isSafeInteger(cost) ||
    cost <= 0 ||
    !idOK(id)
  )
    throw Error("Thông tin QR chưa hợp lệ.");
  const f = (k, v) => k + String(v.length).padStart(2, "0") + v;
  const memo = "HT" + id.substring(0, 8).toUpperCase();
  let s =
    "000201010212" +
    f(
      "38",
      f("00", "A000000727") +
        f("01", f("00", bank.bin) + f("01", bank.account)) +
        f("02", "QRIBFTTA"),
    ) +
    "5303704" +
    f("54", String(cost)) +
    "5802VN" +
    f("62", f("08", memo)) +
    "6304";
  let crc = 65535;
  for (const c of s) {
    crc ^= c.charCodeAt(0) << 8;
    for (let i = 0; i < 8; i++)
      crc = ((crc << 1) ^ (crc & 32768 ? 0x1021 : 0)) & 65535;
  }
  return s + crc.toString(16).toUpperCase().padStart(4, "0");
}
