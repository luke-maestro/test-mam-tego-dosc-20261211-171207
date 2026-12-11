import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { strona, TRENINGI } from "../src/index.js";

test("strona pokazuje każdy trening", () => {
  const html = strona(TRENINGI);
  assert.match(html, /2026-12-08 · bieg · 32 min/);
  assert.match(html, /2026-12-10 · rower · 55 min/);
});

test("punkt zdrowia odpowiada ok", async () => {
  const odpowiedz = await worker.fetch(new Request("https://przyklad.invalid/zdrowie"));
  assert.equal(odpowiedz.status, 200);
  assert.equal(await odpowiedz.text(), "ok");
});

test("strona pokazuje sumę minut po liście", () => {
  const html = strona(TRENINGI);
  assert.match(html, /<\/ul><p id="suma">Suma: 87 min<\/p>/);
});

test("suma jest liczona z przekazanej listy", () => {
  assert.match(strona([{ data: "2026-12-11", rodzaj: "bieg", minuty: 20 }]), /Suma: 20 min/);
});
