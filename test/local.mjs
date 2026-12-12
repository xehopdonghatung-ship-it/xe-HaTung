import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
export function testDb() {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../schema.sql", import.meta.url), "utf8"));
  return {
    prepare(sql) {
      return {
        bind(...p) {
          const q = db.prepare(sql);
          return {
            first() {
              return q.get(...p);
            },
            all() {
              return { results: q.all(...p) };
            },
            run() {
              return { meta: q.run(...p) };
            },
          };
        },
      };
    },
    batch(s) {
      return s.map((t) => t.run());
    },
  };
}
