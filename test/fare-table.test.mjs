import test from "node:test";
import assert from "node:assert/strict";
import { fares, quoteMoney as money } from "../src/common.js";
import { routes, origins, farePage, pageSize } from "../src/fare-table.js";

test("Four featured airport routes, five pickup groups and a four-row page", () => {
  assert.equal(pageSize, 4);
  assert.deepEqual(
    routes().map((r) => r.id),
    [5, 28, 6, 38],
  );
  assert.deepEqual(
    origins.map((g) => routes(g).length),
    [14, 18, 13, 11, 18],
  );
  const seen = new Set();
  for (const group of origins) {
    const list = routes(group);
    for (let start = 0; start < list.length; start += pageSize) {
      const html = farePage(group, "", start);
      const rows = list.slice(start, start + pageSize);
      assert.equal((html.match(/data-route=/g) || []).length, rows.length * 2);
      for (const { id } of rows) {
        assert.equal(fares[id][0], group);
        assert.ok(!seen.has(id));
        seen.add(id);
        for (const [j, car] of [5, 7].entries()) {
          assert.ok(
            html.includes(
              `data-route="${id}" data-car="${car}" aria-label="Đặt xe ${car} chỗ từ ${group} đi ${fares[id][1]}, ${money(fares[id][j + 2])}"`,
            ),
          );
        }
      }
    }
  }
  assert.equal(seen.size, 74);
  assert.equal(routes("all").length, 74);
  assert.match(farePage("all", "", 72), /73–74 \/ 74 tuyến/);
});
test("Search handles directions, aliases, accents and empty groups", () => {
  assert.deepEqual(
    routes("featured", "cxr di vinh hy").map((x) => x.id),
    [6],
  );
  assert.deepEqual(
    routes("all", "Từ Vĩnh Hy đến sân bay Cam Ranh").map((x) => x.id),
    [38],
  );
  assert.deepEqual(
    routes("Phan Rang", "da lat").map((x) => x.id),
    [21],
  );
  assert.equal(routes("featured", "ninh chu").length, 19);
  assert.match(farePage("Ninh Chữ", "xyz"), /data-list="broaden"/);
  assert.match(farePage("all", "xyz"), /data-list="clear"/);
});
